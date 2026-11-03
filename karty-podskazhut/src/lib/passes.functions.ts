import { createServerFn } from "@tanstack/react-start";
import type { CheckoutMode, CheckoutResult, ClaimResult } from "./passes.ts";

const TOKEN_RE = /^[A-Za-z0-9_-]{43}$/;

export const getCheckoutMode = createServerFn({ method: "GET" }).handler(async (): Promise<CheckoutMode> => {
  const { serverCheckoutMode } = await import("./telegram-bot.server.ts");
  return serverCheckoutMode();
});

export const startCheckout = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const lang = input && typeof input === "object" ? (input as { lang?: unknown }).lang : "ru";
    return { lang: lang === "he" ? ("he" as const) : ("ru" as const) };
  })
  .handler(async ({ data }): Promise<CheckoutResult> => {
    const { startCheckout: begin } = await import("./passes.server.ts");
    return begin(data.lang);
  });

export const createOneTimeLink = createServerFn({ method: "POST" }).handler(
  async (): Promise<{ ok: false }> => ({ ok: false }),
);

export const mintPass = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const key = input && typeof input === "object" ? (input as { key?: unknown }).key : "";
    return { key: typeof key === "string" ? key.slice(0, 80) : "" };
  })
  .handler(async ({ data }): Promise<{ ok: true; path: string } | { ok: false }> => {
    const { mintReadingLink } = await import("./passes.server.ts");
    return mintReadingLink(data.key);
  });

export const claimPass = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const token = input && typeof input === "object" ? (input as { token?: unknown }).token : "";
    return { token: typeof token === "string" && token.length <= 500 ? token : "" };
  })
  .handler(async ({ data }): Promise<ClaimResult> => {
    if (data.token.includes("~")) {
      const { claimSignedPass } = await import("./passes.server.ts");
      return claimSignedPass(data.token);
    }
    if (!TOKEN_RE.test(data.token)) return { status: "closed" };
    const { claimPassToken } = await import("./passes.server.ts");
    return claimPassToken(data.token);
  });
