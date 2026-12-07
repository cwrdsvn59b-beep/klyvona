import { createServerFn } from "@tanstack/react-start";
import type { AccessView } from "./access.ts";

function textField(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export const getShopConfig = createServerFn({ method: "GET" }).handler(async (): Promise<{ paymentUrl: string }> => {
  const { paymentUrl } = await import("./access.server.ts");
  return { paymentUrl: paymentUrl() };
});

export const peekAccess = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const token = input && typeof input === "object" ? (input as { token?: unknown }).token : "";
    return { token: textField(token, 80) };
  })
  .handler(async ({ data }): Promise<{ state: "unknown" | "ready" | "mine" | "taken" }> => {
    const { peekToken } = await import("./access.server.ts");
    return { state: await peekToken(data.token) };
  });

export const startAccess = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const token = input && typeof input === "object" ? (input as { token?: unknown }).token : "";
    return { token: textField(token, 80) };
  })
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; reason: "unknown" | "other" | "slow" }> => {
    const { beginAccess } = await import("./access.server.ts");
    return beginAccess(data.token);
  });

export const loadReading = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ reading: AccessView | null; paymentUrl: string }> => {
    const { currentReading, paymentUrl } = await import("./access.server.ts");
    return { reading: await currentReading(), paymentUrl: paymentUrl() };
  },
);

function draftInput(input: unknown) {
  const row = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  return {
    csrf: textField(row.csrf, 80),
    theme: row.theme,
    question: textField(row.question, 300),
    picked: Array.isArray(row.picked) ? row.picked.slice(0, 3) : [],
    phase: row.phase,
  };
}

export const saveReading = createServerFn({ method: "POST" })
  .validator(draftInput)
  .handler(async ({ data }): Promise<AccessView | null> => {
    const { persistDraft } = await import("./access.server.ts");
    return persistDraft(data);
  });

export const completeReading = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const draft = draftInput(input);
    return { csrf: draft.csrf, theme: draft.theme, question: draft.question, picked: draft.picked };
  })
  .handler(async ({ data }): Promise<AccessView | null> => {
    const { finishReading } = await import("./access.server.ts");
    return finishReading(data);
  });

export const issueReading = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
    return { key: textField(row.key, 200), paymentId: textField(row.paymentId, 120) };
  })
  .handler(async ({ data }): Promise<{ ok: true; path: string } | { ok: false; reason: "denied" | "duplicate" }> => {
    const { issueForPayment } = await import("./access.server.ts");
    return issueForPayment(data.key, data.paymentId);
  });
