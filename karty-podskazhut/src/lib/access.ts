import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { pickSpread } from "./reading.ts";
import type { ThemeId } from "../data/arcana.ts";

export type AccessSql = {
  query<T>(text: string, params?: unknown[]): Promise<T[]>;
};

export type AccessPhase = "welcome" | "pick" | "reading";

export type AccessView = {
  status: "active" | "complete";
  phase: AccessPhase;
  spread: number[];
  theme: ThemeId;
  question: string;
  picked: number[];
};

const THEMES = new Set<ThemeId>(["general", "love", "work", "choice"]);

export function newSecret(): string {
  return randomBytes(32).toString("base64url");
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function tokensMatch(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length || left.length === 0) return false;
  return timingSafeEqual(left, right);
}

/** HMAC-SHA256 of the raw body, keyed by the Tribute API key. Header: trbt-signature. */
export function tributeSignature(rawBody: string, apiKey: string): string {
  return createHmac("sha256", apiKey).update(rawBody).digest("hex");
}

export function verifyTributeSignature(rawBody: string, header: string | null, apiKey: string): boolean {
  if (!header || !apiKey) return false;
  const hex = tributeSignature(rawBody, apiKey);
  const b64 = createHmac("sha256", apiKey).update(rawBody).digest("base64");
  return tokensMatch(header.trim(), hex) || tokensMatch(header.trim(), b64);
}

export type TributeGrant = {
  paymentId: string;
  telegramUserId: number | null;
  productId: number;
  amount: number;
  currency: string;
};

export type TributeDecision =
  | { action: "ignore" }
  | { action: "reject" }
  | { action: "grant"; grant: TributeGrant };

export function parseTributeEvent(
  body: unknown,
  expected: { productId?: number; amount: number; currency: string },
): TributeDecision {
  if (!body || typeof body !== "object") return { action: "reject" };
  const name = (body as { name?: unknown }).name;
  if (name !== "new_digital_product") return { action: "ignore" };
  const payload = (body as { payload?: unknown }).payload;
  if (!payload || typeof payload !== "object") return { action: "reject" };
  const row = payload as Record<string, unknown>;
  const productId = typeof row.product_id === "number" ? row.product_id : Number(row.product_id);
  const amount = typeof row.amount === "number" ? row.amount : Number(row.amount);
  const currency = typeof row.currency === "string" ? row.currency.trim().toLowerCase() : "";
  const purchaseId = typeof row.purchase_id === "number" ? row.purchase_id : Number(row.purchase_id);
  if (!Number.isInteger(productId) || !Number.isInteger(amount) || !Number.isInteger(purchaseId) || purchaseId <= 0) {
    return { action: "reject" };
  }
  if (expected.productId !== undefined && productId !== expected.productId) return { action: "ignore" };
  if (amount !== expected.amount || currency !== expected.currency) return { action: "ignore" };
  const telegram = row.telegram_user_id;
  const telegramUserId =
    typeof telegram === "number" && Number.isInteger(telegram)
      ? telegram
      : typeof telegram === "string" && /^\d+$/.test(telegram)
        ? Number(telegram)
        : null;
  return {
    action: "grant",
    grant: {
      paymentId: `tribute:${purchaseId}`,
      telegramUserId,
      productId,
      amount,
      currency,
    },
  };
}

function isUniqueViolation(err: unknown): boolean {
  return Boolean(err && typeof err === "object" && "code" in err && (err as { code?: string }).code === "23505");
}

export async function issueAccess(
  sql: AccessSql,
  paymentId: string,
  random: () => number = Math.random,
): Promise<{ created: true; token: string } | { created: false; token: null }> {
  const trimmed = paymentId.trim();
  if (trimmed.length < 1 || trimmed.length > 120) return { created: false, token: null };
  const token = newSecret();
  const spread = pickSpread(random);
  try {
    await sql.query(
      `insert into reading_access (token_hash, payment_id, status, spread, phase)
       values ($1, $2, 'paid', $3, 'welcome')`,
      [sha256(token), trimmed, JSON.stringify(spread)],
    );
  } catch (err) {
    if (isUniqueViolation(err)) return { created: false, token: null };
    throw err;
  }
  return { created: true, token };
}

export async function forgetUnstarted(sql: AccessSql, paymentId: string): Promise<void> {
  await sql.query(
    `delete from reading_access
      where payment_id = $1 and status = 'paid' and session_hash is null`,
    [paymentId],
  );
}

type AccessRow = {
  status: string;
  spread: string;
  theme: string | null;
  question: string | null;
  picked: string | null;
  phase: string | null;
  session_hash: string | null;
  csrf_hash: string | null;
};

function parseSpread(value: string): number[] | null {
  try {
    const raw = JSON.parse(value) as unknown;
    if (!Array.isArray(raw) || raw.length !== 7) return null;
    const spread = raw.map((item) => Number(item));
    if (spread.some((id) => !Number.isInteger(id) || id < 0 || id > 21)) return null;
    if (new Set(spread).size !== 7) return null;
    return spread;
  } catch {
    return null;
  }
}

function parsePicked(value: string | null): number[] {
  if (!value) return [];
  try {
    const raw = JSON.parse(value) as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.map((item) => Number(item));
  } catch {
    return [];
  }
}

export function viewFromRow(row: AccessRow): AccessView | null {
  const spread = parseSpread(row.spread);
  if (!spread) return null;
  const theme = row.theme && THEMES.has(row.theme as ThemeId) ? (row.theme as ThemeId) : "general";
  const phase: AccessPhase = row.status === "complete" || row.phase === "reading" ? "reading" : row.phase === "pick" ? "pick" : "welcome";
  const picked = parsePicked(row.picked).filter((index) => Number.isInteger(index) && index >= 0 && index <= 6);
  return {
    status: row.status === "complete" ? "complete" : "active",
    phase: row.status === "complete" ? "reading" : phase,
    spread,
    theme,
    question: (row.question ?? "").slice(0, 300),
    picked: [...new Set(picked)].slice(0, 3),
  };
}

export async function readByToken(sql: AccessSql, token: string): Promise<AccessRow | null> {
  const rows = await sql.query<AccessRow>(
    `select status, spread, theme, question, picked, phase, session_hash, csrf_hash
       from reading_access where token_hash = $1`,
    [sha256(token)],
  );
  return rows[0] ?? null;
}

export async function readBySession(sql: AccessSql, sessionSecret: string, csrfSecret: string): Promise<AccessRow | null> {
  if (!sessionSecret || !csrfSecret) return null;
  const rows = await sql.query<AccessRow>(
    `select status, spread, theme, question, picked, phase, session_hash, csrf_hash
       from reading_access where session_hash = $1 and csrf_hash = $2`,
    [sha256(sessionSecret), sha256(csrfSecret)],
  );
  return rows[0] ?? null;
}

export type ActivateResult =
  | { ok: true; already: boolean }
  | { ok: false; reason: "unknown" | "other" };

export async function activateAccess(
  sql: AccessSql,
  token: string,
  sessionSecret: string,
  csrfSecret: string,
): Promise<ActivateResult> {
  const tokenHash = sha256(token);
  const sessionHash = sha256(sessionSecret);
  const csrfHash = sha256(csrfSecret);
  const updated = await sql.query<{ id: string }>(
    `update reading_access
        set status = 'active',
            session_hash = $2,
            csrf_hash = $3,
            activated_at = coalesce(activated_at, now())
      where token_hash = $1
        and status = 'paid'
        and session_hash is null
      returning id::text as id`,
    [tokenHash, sessionHash, csrfHash],
  );
  if (updated.length > 0) return { ok: true, already: false };
  const row = await readByToken(sql, token);
  if (!row) return { ok: false, reason: "unknown" };
  if (row.session_hash === sessionHash && row.csrf_hash === csrfHash) return { ok: true, already: true };
  return { ok: false, reason: "other" };
}

export function cleanDraft(input: {
  theme: unknown;
  question: unknown;
  picked: unknown;
  phase: unknown;
}): { theme: ThemeId; question: string; picked: number[]; phase: "welcome" | "pick" } | null {
  if (typeof input.theme !== "string" || !THEMES.has(input.theme as ThemeId)) return null;
  if (input.phase !== "welcome" && input.phase !== "pick") return null;
  const question = typeof input.question === "string" ? input.question.slice(0, 300) : "";
  if (!Array.isArray(input.picked)) return null;
  const picked = input.picked.map((item) => Number(item));
  if (picked.some((index) => !Number.isInteger(index) || index < 0 || index > 6)) return null;
  if (new Set(picked).size !== picked.length || picked.length > 3) return null;
  if (input.phase === "welcome" && picked.length > 0) return null;
  return { theme: input.theme as ThemeId, question, picked, phase: input.phase };
}

export async function saveDraft(
  sql: AccessSql,
  sessionSecret: string,
  csrfSecret: string,
  draft: { theme: ThemeId; question: string; picked: number[]; phase: "welcome" | "pick" },
): Promise<AccessView | null> {
  const updated = await sql.query<AccessRow>(
    `update reading_access
        set theme = $3, question = $4, picked = $5, phase = $6
      where session_hash = $1 and csrf_hash = $2 and status = 'active'
      returning status, spread, theme, question, picked, phase, session_hash, csrf_hash`,
    [sha256(sessionSecret), sha256(csrfSecret), draft.theme, draft.question, JSON.stringify(draft.picked), draft.phase],
  );
  if (updated[0]) return viewFromRow(updated[0]);
  const existing = await readBySession(sql, sessionSecret, csrfSecret);
  if (!existing || existing.status !== "complete") return null;
  return viewFromRow(existing);
}

export async function completeAccess(
  sql: AccessSql,
  sessionSecret: string,
  csrfSecret: string,
  draft: { theme: ThemeId; question: string; picked: number[] },
): Promise<AccessView | null> {
  if (draft.picked.length !== 3) {
    const existing = await readBySession(sql, sessionSecret, csrfSecret);
    if (existing?.status === "complete") return viewFromRow(existing);
    return null;
  }
  const updated = await sql.query<AccessRow>(
    `update reading_access
        set status = 'complete',
            theme = $3,
            question = $4,
            picked = $5,
            phase = 'reading',
            completed_at = coalesce(completed_at, now())
      where session_hash = $1
        and csrf_hash = $2
        and status = 'active'
      returning status, spread, theme, question, picked, phase, session_hash, csrf_hash`,
    [sha256(sessionSecret), sha256(csrfSecret), draft.theme, draft.question, JSON.stringify(draft.picked)],
  );
  if (updated[0]) return viewFromRow(updated[0]);
  const existing = await readBySession(sql, sessionSecret, csrfSecret);
  if (!existing || existing.status !== "complete") return null;
  return viewFromRow(existing);
}

export async function noteFailedGuess(sql: AccessSql, ipHash: string): Promise<number> {
  await sql.query(`insert into reading_attempt_log (ip_hash) values ($1)`, [ipHash]);
  const rows = await sql.query<{ n: number }>(
    `select count(*)::int as n from reading_attempt_log
      where ip_hash = $1 and created_at > now() - interval '10 minutes'`,
    [ipHash],
  );
  return Number(rows[0]?.n ?? 0);
}

export function tooManyGuesses(count: number): boolean {
  return count > 30;
}
