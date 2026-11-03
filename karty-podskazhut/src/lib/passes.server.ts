import { timingSafeEqual } from "node:crypto";
import { getSql } from "./db.ts";
import { MINT_KEY } from "./mint-secret.server.ts";
import { readTicket } from "./pass-ticket.ts";
import { botToken } from "./telegram-bot.server.ts";
import {
  STAR_PRICE,
  claimOpenedPass,
  claimPass,
  isStarPayment,
  issuePass,
  webhookSecret,
  type CheckoutResult,
  type ClaimResult,
} from "./passes.ts";

const PAYLOAD_RE = /^(ru|he):[A-Za-z0-9_-]{22}$/;

const hookedOrigins = globalThis as typeof globalThis & { __tgHookOrigin?: string };

export async function claimPassToken(token: string): Promise<ClaimResult> {
  const sql = await getSql();
  return claimPass(sql, token);
}

const PAYMENT_WEBHOOK_URL = "https://cards-whisper-klyvona.vercel.app/api/telegram";

export async function claimSignedPass(ticket: string): Promise<ClaimResult> {
  const body = readTicket(botToken(), ticket);
  if (!body) return { status: "closed" };
  try {
    const sql = await getSql();
    return claimOpenedPass(sql, ticket, body.s, body.c);
  } catch {
    return { status: "open", spread: body.s };
  }
}

export async function createPublicReadingLink(): Promise<{ ok: true; path: string }> {
  const sql = await getSql();
  const token = await issuePass(sql, null);
  return { ok: true, path: `/r/${token}` };
}

export async function mintReadingLink(key: string): Promise<{ ok: true; path: string } | { ok: false }> {
  const left = Buffer.from(key);
  const right = Buffer.from(MINT_KEY);
  if (!key || !MINT_KEY || left.length !== right.length || !timingSafeEqual(left, right)) return { ok: false };
  const sql = await getSql();
  const token = await issuePass(sql, null);
  return { ok: true, path: `/r/${token}` };
}

export async function startCheckout(lang: "ru" | "he"): Promise<CheckoutResult> {
  void lang;
  return { ok: false, reason: "unavailable" };
}

export async function handleTelegramUpdate(request: Request): Promise<Response> {
  const bot = botToken();
  if (!bot) return new Response("unavailable", { status: 404 });
  const presented = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!safeEqual(presented, webhookSecret(bot))) return new Response("forbidden", { status: 401 });

  let update: unknown;
  try {
    update = await request.json();
  } catch {
    return new Response("ok");
  }

  const pre = readPreCheckout(update);
  if (pre) {
    const ok = PAYLOAD_RE.test(pre.payload) && isStarPayment(pre.currency, pre.total);
    const answered = await telegramOk(bot, "answerPreCheckoutQuery", {
      pre_checkout_query_id: pre.id,
      ok,
      ...(ok ? {} : { error_message: "Этот счёт уже не действует." }),
    });
    return new Response(answered ? "ok" : "retry", { status: answered ? 200 : 500 });
  }

  const paid = readPaid(update);
  if (!paid || !PAYLOAD_RE.test(paid.payload) || !isStarPayment(paid.currency, paid.total)) {
    return new Response("ok");
  }

  try {
    const sql = await getSql();
    const passToken = await issuePass(sql, paid.chargeId);
    const origin = new URL(request.url).origin;
    const url = `${origin}/r/${passToken}`;
    const text =
      paid.payload.startsWith("he:")
        ? `הפריסה מוכנה. הקישור נפתח פעם אחת:\n${url}`
        : `Расклад готов. Эта ссылка открывается один раз:\n${url}`;
    const sent = await telegramOk(bot, "sendMessage", { chat_id: paid.chatId, text });
    return new Response(sent ? "ok" : "retry", { status: sent ? 200 : 500 });
  } catch {
    return new Response("retry", { status: 500 });
  }
}

async function ensureWebhook(bot: string): Promise<boolean> {
  if (hookedOrigins.__tgHookOrigin === PAYMENT_WEBHOOK_URL) return true;
  const ok = await telegramOk(bot, "setWebhook", {
    url: PAYMENT_WEBHOOK_URL,
    secret_token: webhookSecret(bot),
    allowed_updates: ["message", "pre_checkout_query"],
  });
  if (ok) hookedOrigins.__tgHookOrigin = PAYMENT_WEBHOOK_URL;
  return ok;
}

async function createInvoiceLink(botToken: string, payload: string): Promise<string | null> {
  const result = await telegramCall(botToken, "createInvoiceLink", {
    title: "Карты подскажут",
    description: "Один расклад. Ссылка откроется один раз.",
    payload,
    currency: "XTR",
    prices: [{ label: "Один расклад", amount: STAR_PRICE }],
  });
  return typeof result === "string" && result.startsWith("https://t.me/") ? result : null;
}

async function telegramOk(botToken: string, method: string, body: Record<string, unknown>): Promise<boolean> {
  const result = await telegramCall(botToken, method, body);
  return result !== null;
}

async function telegramCall(botToken: string, method: string, body: Record<string, unknown>): Promise<unknown> {
  const response = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) return null;
  const json = (await response.json()) as { ok?: boolean; result?: unknown };
  if (json.ok !== true) return null;
  return json.result ?? true;
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function readPreCheckout(update: unknown): { id: string; payload: string; currency: unknown; total: unknown } | null {
  if (!update || typeof update !== "object") return null;
  const query = (update as { pre_checkout_query?: unknown }).pre_checkout_query;
  if (!query || typeof query !== "object") return null;
  const row = query as { id?: unknown; invoice_payload?: unknown; currency?: unknown; total_amount?: unknown };
  if (typeof row.id !== "string" || typeof row.invoice_payload !== "string") return null;
  return { id: row.id, payload: row.invoice_payload, currency: row.currency, total: row.total_amount };
}

function readPaid(
  update: unknown,
): { chatId: number; payload: string; currency: unknown; total: unknown; chargeId: string } | null {
  if (!update || typeof update !== "object") return null;
  const message = (update as { message?: unknown }).message;
  if (!message || typeof message !== "object") return null;
  const chat = (message as { chat?: { id?: unknown } }).chat;
  const payment = (message as { successful_payment?: unknown }).successful_payment;
  if (!payment || typeof payment !== "object" || typeof chat?.id !== "number") return null;
  const row = payment as {
    invoice_payload?: unknown;
    currency?: unknown;
    total_amount?: unknown;
    telegram_payment_charge_id?: unknown;
  };
  if (typeof row.invoice_payload !== "string" || typeof row.telegram_payment_charge_id !== "string") return null;
  if (row.telegram_payment_charge_id.length < 1 || row.telegram_payment_charge_id.length > 200) return null;
  return {
    chatId: chat.id,
    payload: row.invoice_payload,
    currency: row.currency,
    total: row.total_amount,
    chargeId: row.telegram_payment_charge_id,
  };
}
