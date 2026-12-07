import { createHash, createHmac, randomBytes } from 'node:crypto';
import { getCookie, setCookie } from '@tanstack/react-start/server';
import { getSql } from './db';
import { env } from './env.server';
import { pickSpread } from './reading';
import { validPaidOrder, type Order } from './paypal.ts';

const COOKIE = 'tarot_paypal_browser';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');


function config() {
  const client = env('PAYPAL_CLIENT_ID');
  const secret = env('PAYPAL_CLIENT_SECRET');
  const origin = env('APP_ORIGIN');
  const mode = env('PAYPAL_ENV') || 'sandbox';
  if (!client || !secret || !origin || !['sandbox', 'live'].includes(mode)) throw new Error('Payment configuration missing');
  const url = new URL(origin);
  if (url.protocol !== 'https:' && !(mode === 'sandbox' && url.hostname === 'localhost')) throw new Error('HTTPS required');
  return { client, secret, origin: url.origin, api: mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com' };
}

async function connection() {
  const cfg = config();
  // Verify durable storage before creating or capturing a real payment.
  if (!env('TAROT_DATABASE_URL') && !env('DATABASE_URL')) throw new Error('Persistent database required');
  const sql = await getSql();
  await sql.query('select id from reading_access limit 1');
  const response = await fetch(`${cfg.api}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${cfg.client}:${cfg.secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials', signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('Payment provider unavailable');
  const auth = await response.json() as { access_token: string };
  async function api(path: string, method = 'GET', body?: unknown, requestId?: string) {
    const result = await fetch(`${cfg.api}${path}`, {
      method,
      headers: { Authorization: `Bearer ${auth.access_token}`, 'Content-Type': 'application/json', ...(requestId ? { 'PayPal-Request-Id': requestId } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(20000),
    });
    if (!result.ok) throw new Error('Payment provider unavailable');
    return result.json();
  }
  return { cfg, sql, api };
}


export async function createCheckout(request: Request): Promise<Response> {
  try {
    const { cfg, api } = await connection();
    if (request.headers.get('origin') !== cfg.origin) return new Response('Forbidden', { status: 403 });
    let browser = getCookie(COOKIE);
    if (!browser || !/^[a-f0-9]{64}$/.test(browser)) browser = randomBytes(32).toString('hex');
    setCookie(COOKIE, browser, { path: '/', secure: cfg.origin.startsWith('https:'), httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 400 });
    const order = await api('/v2/checkout/orders', 'POST', {
      intent: 'CAPTURE',
      purchase_units: [{ custom_id: `tarot:${digest(browser)}`, description: 'Whisper Cards — one symbolic Tarot reading', amount: { currency_code: 'USD', value: '1.00' } }],
      payment_source: { paypal: { experience_context: {
        user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING',
        return_url: `${cfg.origin}/api/paypal/return`, cancel_url: `${cfg.origin}/pay?cancelled=1`,
      } } },
    }, randomBytes(16).toString('hex')) as { links: Array<{ rel: string; href: string }> };
    const approval = order.links.find(link => link.rel === 'payer-action' || link.rel === 'approve');
    if (!approval) throw new Error('Approval unavailable');
    const destination = new URL(approval.href);
    if (!['www.paypal.com', 'www.sandbox.paypal.com'].includes(destination.hostname) || destination.protocol !== 'https:') throw new Error('Invalid approval URL');
    return new Response(null, { status: 303, headers: { Location: approval.href, 'Cache-Control': 'no-store' } });
  } catch {
    return new Response(null, { status: 303, headers: { Location: "/pay?error=1", "Cache-Control": "no-store" } });
  }
}

export async function finishCheckout(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('token') || '';
  const browser = getCookie(COOKIE) || '';
  if (!/^[A-Z0-9]{10,32}$/.test(id) || !/^[a-f0-9]{64}$/.test(browser)) return new Response('Откройте оплату в том же браузере. / פתחו את התשלום באותו דפדפן.', { status: 400 });
  try {
    const { cfg, sql, api } = await connection();
    let order = await api(`/v2/checkout/orders/${id}`) as Order;
    const unit = order.purchase_units?.[0];
    if (order.id !== id || order.purchase_units?.length !== 1 || unit?.custom_id !== `tarot:${digest(browser)}` || unit.amount.currency_code !== 'USD' || unit.amount.value !== '1.00') return new Response('Invalid order', { status: 403 });
    if (order.status === 'APPROVED') {
      try { await api(`/v2/checkout/orders/${id}/capture`, 'POST', {}, `tarot-${id}`); }
      catch { /* A parallel return or timeout may have captured the same order. Recheck PayPal. */ }
      order = await api(`/v2/checkout/orders/${id}`) as Order;
    }
    if (!validPaidOrder(order, id, browser)) return new Response('Платёж ещё не подтверждён. Обновите страницу позже. / התשלום עדיין לא אושר. נסו לרענן מאוחר יותר.', { status: 409, headers: { 'Cache-Control': 'no-store' } });
    // Browser-bound deterministic token makes recovery after retries and restarts possible.
    const token = createHmac('sha256', browser).update(`paypal:${id}`).digest('base64url');
    await sql.query(
      `insert into reading_access (token_hash, payment_id, status, spread, phase)
       values ($1, $2, 'paid', $3, 'welcome') on conflict (payment_id) do nothing`,
      [digest(token), `paypal:${id}`, JSON.stringify(pickSpread(Math.random))],
    );
    return new Response(null, { status: 303, headers: { Location: `${cfg.origin}/r/#${token}`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
  } catch {
    return new Response('Не удалось проверить оплату. Обновите эту страницу для повторной проверки. / בדיקת התשלום נכשלה. רעננו את הדף כדי לנסות שוב.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
