import { createHash, randomBytes, randomInt } from "node:crypto";
import { pickSpread } from "./reading.ts";

export type CheckoutMode = "demo" | "telegram" | "unavailable";

export type ClaimResult = { status: "open"; spread: number[] } | { status: "closed" };

export type CheckoutResult =
  | { ok: true; href: string; demo: boolean }
  | { ok: false; reason: "unavailable" | "failed" };

export interface PassSql {
  query<T>(text: string, params?: unknown[]): Promise<T[]>;
}

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export const STAR_PRICE = 50;

export function checkoutMode(env: NodeJS.ProcessEnv = process.env): CheckoutMode {
  if (env.NODE_ENV !== "production") return "demo";
  if (env.TELEGRAM_BOT_TOKEN?.trim()) return "telegram";
  return "unavailable";
}

export function webhookSecret(botToken: string): string {
  return createHash("sha256").update(`cards-telegram:${botToken}`).digest("hex");
}

export function isStarPayment(currency: unknown, total: unknown): boolean {
  return currency === "XTR" && total === STAR_PRICE;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function parseSpread(value: unknown): number[] | null {
  const raw = typeof value === "string" ? safeJson(value) : value;
  if (!Array.isArray(raw) || raw.length !== 7) return null;
  const spread = raw.map((item) => Number(item));
  if (spread.some((id) => !Number.isInteger(id) || id < 0 || id > 21)) return null;
  if (new Set(spread).size !== 7) return null;
  return spread;
}

function safeJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function isUniqueViolation(err: unknown): boolean {
  return Boolean(err && typeof err === "object" && "code" in err && err.code === "23505");
}

export async function issuePass(sql: PassSql, checkoutId: string | null): Promise<string> {
  if (checkoutId) {
    const existing = await sql.query<{ token: string }>(
      "select token from reading_passes where checkout_id = $1",
      [checkoutId],
    );
    const prior = existing[0]?.token;
    if (prior) return prior;
  }

  const token = randomBytes(32).toString("base64url");
  const spread = pickSpread(() => randomInt(0, 0x100000000) / 0x100000000);
  try {
    await sql.query(
      "insert into reading_passes (token_hash, token, spread, checkout_id) values ($1, $2, $3, $4)",
      [hashToken(token), token, JSON.stringify(spread), checkoutId],
    );
  } catch (err) {
    if (checkoutId && isUniqueViolation(err)) {
      const existing = await sql.query<{ token: string }>(
        "select token from reading_passes where checkout_id = $1",
        [checkoutId],
      );
      const prior = existing[0]?.token;
      if (prior) return prior;
    }
    throw err;
  }
  return token;
}

export async function claimOpenedPass(
  sql: PassSql,
  ticket: string,
  spread: number[],
  chargeId: string,
): Promise<ClaimResult> {
  try {
    await sql.query(
      `insert into reading_passes (token_hash, token, spread, checkout_id, opened_at)
       values ($1, $2, $3, $4, now())`,
      [hashToken(ticket), ticket, JSON.stringify(spread), chargeId],
    );
  } catch (err) {
    if (isUniqueViolation(err)) return { status: "closed" };
    return { status: "open", spread };
  }
  return { status: "open", spread };
}

export async function claimPass(sql: PassSql, token: string): Promise<ClaimResult> {
  if (!TOKEN_RE.test(token)) return { status: "closed" };
  const opened = await sql.query<{ spread: string }>(
    `update reading_passes
        set opened_at = now()
      where token_hash = $1
        and opened_at is null
      returning spread`,
    [hashToken(token)],
  );
  const spread = parseSpread(opened[0]?.spread);
  if (!spread) return { status: "closed" };
  return { status: "open", spread };
}
