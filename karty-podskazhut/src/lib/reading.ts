import { ARCANA, ARCANA_BY_ID, type ThemeId } from "../data/arcana.ts";
import { ARCANA_HE_BY_ID } from "../data/arcana.he.ts";
import { COPY, type Lang } from "../data/copy.ts";

export type { Lang } from "../data/copy.ts";

const DECK = { ru: ARCANA_BY_ID, he: ARCANA_HE_BY_ID } as const;

export function pickSpread(random: () => number): number[] {
  const ids = ARCANA.map((card) => card.id);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const current = ids[i]!;
    ids[i] = ids[j]!;
    ids[j] = current;
  }
  return ids.slice(0, 7);
}

export function addPick(picked: readonly number[], index: number): number[] {
  if (picked.length >= 3) return [...picked];
  if (index < 0 || index > 6) return [...picked];
  if (picked.includes(index)) return [...picked];
  return [...picked, index];
}

export function chosenIds(spread: readonly number[], picked: readonly number[]): number[] {
  return picked.map((slot) => {
    const id = spread[slot];
    if (id === undefined || ARCANA_BY_ID[id] === undefined) {
      throw new Error("В раскладе не хватает карты");
    }
    return id;
  });
}

export function cardById(id: number, lang: Lang = "ru") {
  const card = DECK[lang][id];
  if (!card) throw new Error("Неизвестная карта");
  return card;
}

export function composeSummary(
  ids: readonly number[],
  theme: ThemeId,
  hasQuestion: boolean,
  lang: Lang = "ru",
): string {
  const text = COPY[lang];
  const cards = ids.map((id) => cardById(id, lang));
  if (cards.length !== 3) throw new Error("Для итога нужны три карты");
  const [first, second, third] = cards as [
    (typeof cards)[number],
    (typeof cards)[number],
    (typeof cards)[number],
  ];
  return [
    text.summaryLead[theme],
    text.summaryQuestion[hasQuestion ? "yes" : "no"],
    text.summaryNames(first.name, second.name, third.name),
    text.summaryInfluence(first.essence[theme]),
    text.summaryFocus(second.essence[theme]),
    text.summaryStep(third.essence[theme]),
  ].join(" ");
}

export function reflectionFor(ids: readonly number[], theme: ThemeId, lang: Lang = "ru"): string {
  const pool = COPY[lang].reflections[theme];
  const [first = 0, second = 0, third = 0] = ids;
  const index = Math.abs(first * 3 + second * 5 + third * 7) % pool.length;
  return pool[index]!;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
