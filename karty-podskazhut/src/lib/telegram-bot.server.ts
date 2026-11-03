import { checkoutMode, type CheckoutMode } from "./passes.ts";
import { BOT_TOKEN } from "./telegram-secret.server.ts";

export function botToken(env: NodeJS.ProcessEnv = process.env): string {
  return env.TELEGRAM_BOT_TOKEN?.trim() || BOT_TOKEN;
}

export function serverCheckoutMode(env: NodeJS.ProcessEnv = process.env): CheckoutMode {
  return checkoutMode({ ...env, TELEGRAM_BOT_TOKEN: botToken(env) });
}
