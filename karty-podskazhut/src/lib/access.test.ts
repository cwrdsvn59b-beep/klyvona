import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import {
  activateAccess,
  completeAccess,
  issueAccess,
  parseTributeEvent,
  readBySession,
  readByToken,
  saveDraft,
  tributeSignature,
  verifyTributeSignature,
  viewFromRow,
  type AccessSql,
} from "./access.ts";

let sql: AccessSql;

test.before(async () => {
  const pg = new PGlite();
  const schema = readFileSync(new URL("../../migrations/0003_reading_access.sql", import.meta.url), "utf8");
  await pg.exec(schema);
  sql = {
    query: async <T>(text: string, params: unknown[] = []) => {
      const result = await pg.query<T>(text, params);
      return result.rows;
    },
  };
});

test("неоплаченный и поддельный paid=true не создают доступ", () => {
  assert.equal(parseTributeEvent({ paid: true }, { amount: 100, currency: "usd" }).action, "ignore");
  assert.equal(parseTributeEvent({ name: "shop_order", payload: {} }, { amount: 100, currency: "usd" }).action, "ignore");
});

test("вебхук Tribute принимается только с верной подписью, суммой и товаром", () => {
  const body = JSON.stringify({
    name: "new_digital_product",
    payload: {
      product_id: 7,
      amount: 100,
      currency: "usd",
      purchase_id: 55,
      telegram_user_id: 42,
    },
  });
  const key = "api-key";
  assert.equal(verifyTributeSignature(body, "nope", key), false);
  assert.equal(verifyTributeSignature(body, tributeSignature(body, key), key), true);
  assert.equal(verifyTributeSignature(body, tributeSignature(body, "other"), key), false);
  const grant = parseTributeEvent(JSON.parse(body), { productId: 7, amount: 100, currency: "usd" });
  assert.equal(grant.action, "grant");
  if (grant.action === "grant") assert.equal(grant.grant.paymentId, "tribute:55");
  assert.equal(parseTributeEvent(JSON.parse(body), { productId: 7, amount: 250, currency: "usd" }).action, "ignore");
  assert.equal(parseTributeEvent(JSON.parse(body), { productId: 8, amount: 100, currency: "usd" }).action, "ignore");
});

test("один платёж создаёт один доступ, чтение не активирует его", async () => {
  const first = await issueAccess(sql, "pay-1");
  assert.equal(first.created, true);
  const second = await issueAccess(sql, "pay-1");
  assert.equal(second.created, false);
  assert.equal(second.token, null);
  if (!first.created) return;
  const before = await readByToken(sql, first.token);
  assert.equal(before?.status, "paid");
  assert.equal(before?.session_hash, null);
  const again = await readByToken(sql, first.token);
  assert.equal(again?.status, "paid");
  assert.equal(await readByToken(sql, "missing-token-value"), null);
});

test("ссылку активирует одна сессия, вторая получает отказ", async () => {
  const issued = await issueAccess(sql, "pay-2");
  if (!issued.created) throw new Error("no token");
  const winner = await activateAccess(sql, issued.token, "session-a", "csrf-a");
  const loser = await activateAccess(sql, issued.token, "session-b", "csrf-b");
  const same = await activateAccess(sql, issued.token, "session-a", "csrf-a");
  assert.deepEqual(winner, { ok: true, already: false });
  assert.deepEqual(loser, { ok: false, reason: "other" });
  assert.deepEqual(same, { ok: true, already: true });
});

test("одновременная активация оставляет одну сессию", async () => {
  const issued = await issueAccess(sql, "pay-race");
  if (!issued.created) throw new Error("no token");
  const [a, b] = await Promise.all([
    activateAccess(sql, issued.token, "race-a", "csrf-a"),
    activateAccess(sql, issued.token, "race-b", "csrf-b"),
  ]);
  const oks = [a, b].filter((item) => item.ok);
  assert.equal(oks.length, 1);
});

test("обновление сохраняет черновик, завершение одно, повтор отдаёт тот же результат", async () => {
  const issued = await issueAccess(sql, "pay-3");
  if (!issued.created) throw new Error("no token");
  await activateAccess(sql, issued.token, "sess-3", "csrf-3");
  const draft = await saveDraft(sql, "sess-3", "csrf-3", {
    theme: "love",
    question: "вопрос",
    picked: [0, 2],
    phase: "pick",
  });
  assert.equal(draft?.theme, "love");
  assert.deepEqual(draft?.picked, [0, 2]);
  const row = await readBySession(sql, "sess-3", "csrf-3");
  assert.equal(row?.status, "active");
  const done = await completeAccess(sql, "sess-3", "csrf-3", {
    theme: "love",
    question: "вопрос",
    picked: [0, 2, 4],
  });
  assert.equal(done?.status, "complete");
  assert.deepEqual(done?.picked, [0, 2, 4]);
  const replay = await completeAccess(sql, "sess-3", "csrf-3", {
    theme: "work",
    question: "другое",
    picked: [1, 1, 1],
  });
  assert.equal(replay?.theme, "love");
  assert.equal(replay?.question, "вопрос");
  assert.deepEqual(replay?.picked, [0, 2, 4]);
  const changed = await saveDraft(sql, "sess-3", "csrf-3", {
    theme: "work",
    question: "нет",
    picked: [],
    phase: "welcome",
  });
  assert.equal(changed?.status, "complete");
  assert.equal(changed?.theme, "love");
  const other = await readBySession(sql, "sess-9", "csrf-9");
  assert.equal(other, null);
  assert.ok(viewFromRow(row!));
});

test("после перечитывания из базы ограничение остаётся", async () => {
  const row = await readByToken(sql, "nope");
  assert.equal(row, null);
  const issued = await issueAccess(sql, "pay-keep");
  if (!issued.created) throw new Error("no token");
  await activateAccess(sql, issued.token, "keep", "keep-csrf");
  await completeAccess(sql, "keep", "keep-csrf", { theme: "general", question: "", picked: [0, 1, 2] });
  const stored = await readBySession(sql, "keep", "keep-csrf");
  assert.equal(stored?.status, "complete");
});
