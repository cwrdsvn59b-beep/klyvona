import assert from "node:assert/strict";
import test from "node:test";
import { ARCANA, type ThemeId } from "../data/arcana.ts";
import { ARCANA_HE } from "../data/arcana.he.ts";
import {
  addPick,
  chosenIds,
  composeSummary,
  mulberry32,
  pickSpread,
  reflectionFor,
} from "./reading.ts";

const themes: ThemeId[] = ["general", "love", "work", "choice"];

test("колода полная и без пустых текстов", () => {
  assert.equal(ARCANA.length, 22);
  const ids = new Set<number>();
  const names = new Set<string>();
  for (const card of ARCANA) {
    assert.equal(card.id, ARCANA.indexOf(card));
    ids.add(card.id);
    names.add(card.name);
    assert.ok(card.symbol.length > 40);
    assert.ok(card.advice.length > 20);
    for (const theme of themes) {
      assert.ok(card.themes[theme].length > 40, `${card.name} ${theme}`);
      assert.ok(card.essence[theme].length > 10, `${card.name} essence ${theme}`);
    }
    for (const position of ["influence", "focus", "step"] as const) {
      assert.ok(card.positions[position].length > 30, `${card.name} ${position}`);
    }
  }
  assert.equal(ids.size, 22);
  assert.equal(names.size, 22);
});

test("семь карт разные и стабильны для одного семени", () => {
  for (let seed = 1; seed <= 40; seed += 1) {
    const spread = pickSpread(mulberry32(seed));
    assert.equal(spread.length, 7);
    assert.equal(new Set(spread).size, 7);
    assert.ok(spread.every((id) => id >= 0 && id <= 21));
  }
  assert.deepEqual(pickSpread(mulberry32(7)), pickSpread(mulberry32(7)));
  assert.notDeepEqual(pickSpread(mulberry32(7)), pickSpread(mulberry32(8)));
});

test("можно выбрать только три разные позиции", () => {
  let picked = addPick([], 2);
  picked = addPick(picked, 2);
  picked = addPick(picked, 5);
  picked = addPick(picked, 0);
  picked = addPick(picked, 1);
  assert.deepEqual(picked, [2, 5, 0]);
  assert.deepEqual(addPick(picked, 4), [2, 5, 0]);
});

test("темы и порядок карт меняют итог, вопрос не притворяется разбором текста", () => {
  const love = composeSummary([0, 1, 13], "love", true);
  const work = composeSummary([0, 1, 13], "work", true);
  const flipped = composeSummary([13, 1, 0], "love", true);
  assert.notEqual(love, work);
  assert.notEqual(love, flipped);
  assert.match(love, /Шут/);
  assert.match(love, /Маг/);
  assert.match(love, /Смерть/);
  assert.match(love, /не читают мысли/);
  assert.match(love, /не разбирается/);
  assert.match(work, /нет обещания дохода/);
  assert.doesNotMatch(love, /вернётся к вам/);
});

test("вопрос для размышления стабилен и зависит от темы", () => {
  const a = reflectionFor([3, 8, 18], "choice");
  assert.equal(a, reflectionFor([3, 8, 18], "choice"));
  assert.notEqual(a, reflectionFor([3, 8, 18], "work"));
  assert.equal(chosenIds([4, 9, 2, 7, 1, 6, 0], [6, 1, 3]).join(","), "0,9,7");
});

test("тяжёлые карты объясняются спокойно", () => {
  const death = ARCANA[13]!;
  assert.match(death.symbol, /не предсказывает физический/);
  assert.match(ARCANA[15]!.symbol, /не зло/);
  assert.match(ARCANA[16]!.symbol, /не катастрофа/);
  const blob = JSON.stringify(ARCANA);
  assert.match(blob, /не гарантирует/);
  assert.doesNotMatch(blob, /гарантированн/i);
  assert.doesNotMatch(blob, /инвестиц/i);
  assert.doesNotMatch(blob, /диагноз/i);
  assert.doesNotMatch(blob, /он вернётся|она вернётся|партнёр вернётся/);
});

test("иврит покрывает всю колоду и меняет итог", () => {
  assert.equal(ARCANA_HE.length, 22);
  const names = new Set<string>();
  for (const card of ARCANA_HE) {
    assert.equal(card.id, ARCANA[card.id]!.id);
    names.add(card.name);
    assert.ok(card.symbol.length > 40, card.name);
    assert.ok(card.advice.length > 20, card.name);
    for (const theme of themes) {
      assert.ok(card.themes[theme].length > 40, `${card.name} ${theme}`);
      assert.ok(card.essence[theme].length > 10, `${card.name} ${theme}`);
    }
    for (const position of ["influence", "focus", "step"] as const) {
      assert.ok(card.positions[position].length > 30, `${card.name} ${position}`);
    }
  }
  assert.equal(names.size, 22);
  const he = composeSummary([0, 1, 13], "love", true, "he");
  const ru = composeSummary([0, 1, 13], "love", true, "ru");
  assert.notEqual(he, ru);
  assert.match(he, /השוטה/);
  assert.match(he, /הקוסם/);
  assert.match(he, /המוות/);
  assert.match(he, /אינם קוראים את מחשבותיו/);
  assert.match(ARCANA_HE[13]!.symbol, /אינו חוזה מוות פיזי/);
  assert.match(ARCANA_HE[15]!.symbol, /אינו רוע/);
  assert.match(ARCANA_HE[16]!.symbol, /אינו אסון/);
  assert.equal(reflectionFor([3, 8, 18], "choice", "he"), reflectionFor([3, 8, 18], "choice", "he"));
  assert.notEqual(reflectionFor([3, 8, 18], "choice", "he"), reflectionFor([3, 8, 18], "choice", "ru"));
});
