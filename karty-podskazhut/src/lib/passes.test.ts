import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { parseGrant } from "./pass-grant.ts";
import { readTicket } from "./pass-ticket.ts";
import {
  checkoutMode,
  claimOpenedPass,
  claimPass,
  isStarPayment,
  issuePass,
  webhookSecret,
  type PassSql,
} from "./passes.ts";

let sql: PassSql;

test.before(async () => {
  const pg = new PGlite();
  const schema = readFileSync(new URL("../../migrations/0002_reading_passes.sql", import.meta.url), "utf8");
  await pg.exec(schema);
  sql = {
    query: async <T>(text: string, params: unknown[] = []) => {
      const result = await pg.query<T>(text, params);
      return result.rows;
    },
  };
});

test("режим оплаты: предпросмотр, telegram или закрыто", () => {
  assert.equal(checkoutMode({ NODE_ENV: "development" } as NodeJS.ProcessEnv), "demo");
  assert.equal(
    checkoutMode({ NODE_ENV: "development", TELEGRAM_BOT_TOKEN: "123:abc" } as NodeJS.ProcessEnv),
    "demo",
  );
  assert.equal(checkoutMode({ NODE_ENV: "production" } as NodeJS.ProcessEnv), "unavailable");
  assert.equal(
    checkoutMode({ NODE_ENV: "production", TELEGRAM_BOT_TOKEN: "123:abc" } as NodeJS.ProcessEnv),
    "telegram",
  );
  assert.equal(isStarPayment("XTR", 50), true);
  assert.equal(isStarPayment("USD", 100), false);
  assert.match(webhookSecret("123:abc"), /^[a-f0-9]{64}$/);
});

test("ссылка открывается один раз и отдаёт семь разных карт", async () => {
  const token = await issuePass(sql, null);
  const first = await claimPass(sql, token);
  assert.equal(first.status, "open");
  if (first.status === "open") {
    assert.equal(first.spread.length, 7);
    assert.equal(new Set(first.spread).size, 7);
  }
  assert.equal((await claimPass(sql, token)).status, "closed");
});

test("одна оплата не создаёт вторую ссылку", async () => {
  const first = await issuePass(sql, "charge-same");
  const second = await issuePass(sql, "charge-same");
  assert.equal(first, second);
});

test("испорченный след вкладки не принимается", () => {
  assert.equal(parseGrant(null), null);
  assert.equal(parseGrant("{"), null);
  assert.equal(
    parseGrant(JSON.stringify({ spread: [1], picked: [], phase: "welcome", theme: "general" })),
    null,
  );
  assert.ok(
    parseGrant(JSON.stringify({ spread: [0, 1, 2, 3, 4, 5, 6], picked: [], phase: "welcome", theme: "general" })),
  );
});

test("подписанный билет открывается один раз", async () => {
  const body = { s: [0, 1, 2, 3, 4, 5, 6], c: "chg_ticket", l: "ru" as const };
  const raw = Buffer.from(JSON.stringify(body)).toString("base64url");
  const mac = createHmac("sha256", "secret").update(raw).digest("base64url");
  const ticket = `${raw}~${mac}`;
  assert.deepEqual(readTicket("secret", ticket)?.s, body.s);
  assert.equal(readTicket("other", ticket), null);
  assert.equal((await claimOpenedPass(sql, ticket, body.s, body.c)).status, "open");
  assert.equal((await claimOpenedPass(sql, ticket, body.s, body.c)).status, "closed");
});
