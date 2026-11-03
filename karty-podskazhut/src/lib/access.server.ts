import { getCookie, getRequestIP, getRequestProtocol, getRequestHost, setCookie } from "@tanstack/react-start/server";
import { getSql } from "./db.ts";
import { env } from "./env.server.ts";
import { botToken } from "./telegram-bot.server.ts";
import {
  activateAccess,
  completeAccess,
  forgetUnstarted,
  issueAccess,
  newSecret,
  noteFailedGuess,
  parseTributeEvent,
  readBySession,
  readByToken,
  saveDraft,
  sha256,
  tokensMatch,
  tooManyGuesses,
  verifyTributeSignature,
  viewFromRow,
  cleanDraft,
  type AccessView,
} from "./access.ts";

const SESSION_COOKIE = "cards_session";
const CSRF_COOKIE = "cards_csrf";

function ipPepper(): string | null {
  return env("IP_HASH_PEPPER") ?? null;
}

function cookieSecure(): boolean {
  return getRequestProtocol() === "https";
}

function writeSessionCookies(sessionSecret: string, csrfSecret: string): void {
  const secure = cookieSecure();
  const base = { path: "/", sameSite: "lax" as const, secure, maxAge: 60 * 60 * 24 * 400 };
  setCookie(SESSION_COOKIE, sessionSecret, { ...base, httpOnly: true });
  setCookie(CSRF_COOKIE, csrfSecret, { ...base, httpOnly: false });
}

export function paymentUrl(): string {
  const value = env("PAYMENT_URL");
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

export function adminAuthorized(key: string): boolean {
  const expected = env("ADMIN_KEY");
  if (!expected || !key) return false;
  return tokensMatch(key, expected);
}

function expectedTribute() {
  const productRaw = env("TRIBUTE_PRODUCT_ID");
  const productId = productRaw && /^\d+$/.test(productRaw) ? Number(productRaw) : undefined;
  const amountRaw = env("TRIBUTE_AMOUNT");
  const amount = amountRaw && /^\d+$/.test(amountRaw) ? Number(amountRaw) : 100;
  const currency = (env("TRIBUTE_CURRENCY") ?? "usd").toLowerCase();
  return { productId, amount, currency };
}

export async function peekToken(token: string): Promise<"unknown" | "ready" | "mine" | "taken"> {
  if (!token || token.length > 80) return "unknown";
  const sql = await getSql();
  const row = await readByToken(sql, token);
  if (!row) return "unknown";
  if (row.status === "paid" || !row.session_hash) return "ready";
  const session = getCookie(SESSION_COOKIE) ?? "";
  const csrf = getCookie(CSRF_COOKIE) ?? "";
  if (session && csrf && row.session_hash === sha256(session) && row.csrf_hash === sha256(csrf)) return "mine";
  return "taken";
}

export async function beginAccess(token: string): Promise<{ ok: true } | { ok: false; reason: "unknown" | "other" | "slow" }> {
  if (!token || token.length > 80) return { ok: false, reason: "unknown" };
  const sql = await getSql();
  const session = getCookie(SESSION_COOKIE) ?? "";
  const csrf = getCookie(CSRF_COOKIE) ?? "";
  if (session && csrf) {
    const row = await readByToken(sql, token);
    if (row && row.session_hash === sha256(session) && row.csrf_hash === sha256(csrf)) return { ok: true };
  }
  const pepper = ipPepper();
  const ip = getRequestIP() ?? "";
  if (pepper && ip) {
    const count = await recentGuesses(sha256(`${pepper}:${ip}`));
    if (tooManyGuesses(count)) return { ok: false, reason: "slow" };
  }
  const nextSession = newSecret();
  const nextCsrf = newSecret();
  const result = await activateAccess(sql, token, nextSession, nextCsrf);
  if (!result.ok) {
    if (result.reason === "unknown" && pepper && ip) {
      await noteFailedGuess(sql, sha256(`${pepper}:${ip}`));
    }
    return result;
  }
  if (!result.already) writeSessionCookies(nextSession, nextCsrf);
  return { ok: true };
}

async function recentGuesses(ipHash: string): Promise<number> {
  const sql = await getSql();
  const rows = await sql.query<{ n: number }>(
    `select count(*)::int as n from reading_attempt_log
      where ip_hash = $1 and created_at > now() - interval '10 minutes'`,
    [ipHash],
  );
  return Number(rows[0]?.n ?? 0);
}

export async function currentReading(): Promise<AccessView | null> {
  const session = getCookie(SESSION_COOKIE) ?? "";
  const csrf = getCookie(CSRF_COOKIE) ?? "";
  if (!session || !csrf) return null;
  const sql = await getSql();
  const row = await readBySession(sql, session, csrf);
  if (!row || (row.status !== "active" && row.status !== "complete")) return null;
  return viewFromRow(row);
}

export async function persistDraft(input: {
  csrf: string;
  theme: unknown;
  question: unknown;
  picked: unknown;
  phase: unknown;
}): Promise<AccessView | null> {
  const csrf = getCookie(CSRF_COOKIE) ?? "";
  const session = getCookie(SESSION_COOKIE) ?? "";
  if (!session || !csrf || !tokensMatch(csrf, input.csrf)) return null;
  const draft = cleanDraft(input);
  if (!draft) {
    const sql = await getSql();
    const row = await readBySession(sql, session, csrf);
    return row?.status === "complete" ? viewFromRow(row) : null;
  }
  const sql = await getSql();
  return saveDraft(sql, session, csrf, draft);
}

export async function finishReading(input: {
  csrf: string;
  theme: unknown;
  question: unknown;
  picked: unknown;
}): Promise<AccessView | null> {
  const csrf = getCookie(CSRF_COOKIE) ?? "";
  const session = getCookie(SESSION_COOKIE) ?? "";
  if (!session || !csrf || !tokensMatch(csrf, input.csrf)) return null;
  const draft = cleanDraft({ ...input, phase: "pick" });
  if (!draft || draft.picked.length !== 3) {
    const sql = await getSql();
    const row = await readBySession(sql, session, csrf);
    return row?.status === "complete" ? viewFromRow(row) : null;
  }
  const sql = await getSql();
  return completeAccess(sql, session, csrf, draft);
}

export async function issueForPayment(key: string, paymentId: string): Promise<{ ok: true; path: string } | { ok: false; reason: "denied" | "duplicate" }> {
  if (!adminAuthorized(key)) return { ok: false, reason: "denied" };
  const sql = await getSql();
  const issued = await issueAccess(sql, paymentId);
  if (!issued.created) return { ok: false, reason: "duplicate" };
  return { ok: true, path: `/r#${issued.token}` };
}

export async function handleTributeWebhook(request: Request): Promise<Response> {
  const apiKey = env("TRIBUTE_API_KEY");
  if (!apiKey) return new Response("unconfigured", { status: 503 });
  const raw = await request.text();
  const header = request.headers.get("trbt-signature");
  if (!verifyTributeSignature(raw, header, apiKey)) return new Response("forbidden", { status: 401 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response("bad", { status: 400 });
  }
  const decision = parseTributeEvent(body, expectedTribute());
  if (decision.action === "ignore") return new Response("ok");
  if (decision.action === "reject") return new Response("bad", { status: 400 });
  const bot = botToken();
  if (!bot || decision.grant.telegramUserId === null) return new Response("retry", { status: 500 });
  const sql = await getSql();
  const issued = await issueAccess(sql, decision.grant.paymentId);
  if (!issued.created) return new Response("ok");
  const origin = env("APP_ORIGIN") || `${getRequestProtocol()}://${getRequestHost()}`;
  const url = `${origin.replace(/\/$/, "")}/r#${issued.token}`;
  const text = `Расклад готов. Ссылка одна, для вашего браузера:\n${url}\n\nהפריסה מוכנה. קישור אחד, לדפדפן שלכם:\n${url}`;
  const sent = await sendTelegram(bot, decision.grant.telegramUserId, text);
  if (!sent) {
    await forgetUnstarted(sql, decision.grant.paymentId);
    return new Response("retry", { status: 500 });
  }
  return new Response("ok");
}

async function sendTelegram(token: string, chatId: number, text: string): Promise<boolean> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return false;
    const json = (await response.json()) as { ok?: boolean };
    return json.ok === true;
  } catch {
    return false;
  }
}
