import assert from "node:assert/strict";
import { test } from "node:test";
import { MEALS, PROTEINS, SOUPS, SWALLOWS } from "../lib/data/seed";
import { scoreCandidate, type ScoreCtx } from "../lib/engine/recommendation";
import type { Meal } from "../lib/types";

const all = (list: object[]) => list.map((x, i) => ({ id: String(i), isActive: true, ...x }));
const meals = all(MEALS) as unknown as Meal[];
const CUISINES = ["Yoruba", "Igbo", "Hausa/Fulani", "Efik/Ibibio", "Edo", "Ijaw", "Urhobo/Isoko", "Tiv/Benue", "Mixed Nigerian", "Popular across Nigeria"];

const ctx = (cuisine: string, preferences: object[] = []) => ({
  household: { primaryCuisine: cuisine, secondaryCuisine: cuisine === "Mixed Nigerian" ? "Yoruba, Igbo" : "Popular across Nigeria" },
  preferences, exclusions: [], recentHistory: [], pantry: [], proteins: all(PROTEINS), soups: all(SOUPS), swallows: all(SWALLOWS),
}) as unknown as ScoreCtx;

test("a dish keeps its own soup and swallow, whatever the household's cuisine", () => {
  for (const cuisine of CUISINES) for (const m of meals) {
    const c = scoreCandidate(m, "DINNER", ctx(cuisine));
    assert.equal(c?.selectedSoup ?? null, m.defaultSoup ?? null, `${cuisine}: soup of ${m.name}`);
    assert.equal(c?.selectedSwallow ?? null, m.defaultSwallow ?? null, `${cuisine}: swallow of ${m.name}`);
  }
});

test("a soup or swallow to avoid counts against the dish and is never renamed", () => {
  const dish = meals.find((m) => m.name === "Pounded Yam + Egusi Soup")!;
  const plain = scoreCandidate(dish, "DINNER", ctx("Igbo"))!;
  for (const [category, itemName] of [["SOUP", "Egusi Soup"], ["SWALLOW", "Pounded Yam"]]) {
    const c = scoreCandidate(dish, "DINNER", ctx("Igbo", [{ id: "p", category, itemName, level: "AVOID" }]))!;
    assert.equal(c.selectedSoup, "Egusi Soup");
    assert.equal(c.selectedSwallow, "Pounded Yam");
    assert.ok(c.score < plain.score - 50, `${itemName} should lower the score`);
  }
});

test("a dish that names no soup still gets one from the household's cuisine", () => {
  const plain = { ...meals.find((m) => m.name === "Pounded Yam + Egusi Soup")!, name: "Pounded Yam", defaultSoup: null } as Meal;
  assert.equal(scoreCandidate(plain, "DINNER", ctx("Igbo"))!.selectedSoup, "Ofe Nsala (White Soup)");
});
