import { createHmac, timingSafeEqual } from "node:crypto";

export type TicketBody = { s: number[]; c: string; l: "ru" | "he" };

export function readTicket(secret: string, ticket: string): TicketBody | null {
  const cut = ticket.indexOf("~");
  if (cut < 10 || cut !== ticket.lastIndexOf("~")) return null;
  const raw = ticket.slice(0, cut);
  const mac = ticket.slice(cut + 1);
  const expected = createHmac("sha256", secret).update(raw).digest("base64url");
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as Partial<TicketBody>;
    if (!Array.isArray(parsed.s) || parsed.s.length !== 7) return null;
    if (!parsed.s.every((n) => Number.isInteger(n) && n >= 0 && n <= 21)) return null;
    if (new Set(parsed.s).size !== 7) return null;
    if (parsed.l !== "ru" && parsed.l !== "he") return null;
    if (typeof parsed.c !== "string" || parsed.c.length < 1 || parsed.c.length > 200) return null;
    return { s: parsed.s, c: parsed.c, l: parsed.l };
  } catch {
    return null;
  }
}
