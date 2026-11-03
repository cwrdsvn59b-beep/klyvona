import type { ThemeId } from "../data/arcana.ts";

export type PassPhase = "welcome" | "pick" | "reading";

export type PassGrant = {
  spread: number[];
  picked: number[];
  phase: PassPhase;
  theme: ThemeId;
};

const THEMES = new Set<ThemeId>(["general", "love", "work", "choice"]);

export function grantKey(token: string): string {
  return `cards-pass:${token}`;
}

export function parseGrant(raw: string | null): PassGrant | null {
  if (!raw) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.spread) || record.spread.length !== 7) return null;
  const spread = record.spread.map((item) => Number(item));
  if (spread.some((id) => !Number.isInteger(id) || id < 0 || id > 21)) return null;
  if (new Set(spread).size !== 7) return null;
  if (!Array.isArray(record.picked) || record.picked.length > 3) return null;
  const picked = record.picked.map((item) => Number(item));
  if (picked.some((index) => !Number.isInteger(index) || index < 0 || index > 6)) return null;
  if (new Set(picked).size !== picked.length) return null;
  if (record.phase !== "welcome" && record.phase !== "pick" && record.phase !== "reading") return null;
  if (typeof record.theme !== "string" || !THEMES.has(record.theme as ThemeId)) return null;
  if (record.phase === "reading" && picked.length !== 3) return null;
  if (record.phase === "welcome" && picked.length !== 0) return null;
  return {
    spread,
    picked,
    phase: record.phase,
    theme: record.theme as ThemeId,
  };
}

export function readGrant(token: string): PassGrant | null {
  try {
    return parseGrant(sessionStorage.getItem(grantKey(token)));
  } catch {
    return null;
  }
}

export function writeGrant(token: string, grant: PassGrant): void {
  try {
    sessionStorage.setItem(grantKey(token), JSON.stringify(grant));
  } catch {
    // The tab can still finish this reading if storage is blocked.
  }
}
