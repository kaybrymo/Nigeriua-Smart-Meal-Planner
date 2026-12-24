// The dish catalogue: enough for every cuisine, and complete enough to cook from and to check for avoided foods.
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { test } from "node:test";
import { avoidOf, FOOD_GROUPS, foundIn, mealConflicts } from "../lib/avoid";
import { REGIONAL_DISHES, REGIONAL_SOUPS } from "../lib/data/regional";
import { CUISINES } from "../lib/data/seed";
import { getPreparationGuide, hasWrittenRecipe } from "../lib/engine/harmonizer";
import { isLightBreakfastMeal } from "../lib/engine/recommendation";
import { sameFood } from "../lib/food-names";
import { FOOD_PHOTOS, foodPhoto, smallPhoto } from "../lib/food-photos";
import { catalogueIngredients, checkDishes, testStock } from "../lib/test-kitchen";
import { cat, check, CRAYFISH, foods, GROUNDNUT, home, pantry } from "./household";

const REGIONS = CUISINES.filter((c) => c !== "Mixed Nigerian");
const of = (c: string) => cat.meals.filter((m) => m.associatedCuisines.split(",").includes(c));

test("every cuisine has at least 8 dishes, with a breakfast among them", () => {
  for (const c of REGIONS) {
    assert.ok(of(c).length >= 8, `${c} has ${of(c).length}`);
    assert.ok(of(c).some((m) => m.mealPeriods.includes("BREAKFAST") && isLightBreakfastMeal(m)), `${c} has no breakfast`);
  }
});

test("no dish or soup is listed twice, and each names a real cuisine, soup, swallow and protein", () => {
  const names = (l: { name: string }[]) => l.map((x) => x.name.toLowerCase());
  for (const l of [cat.meals, cat.soups]) assert.equal(new Set(names(l)).size, l.length);
  for (const m of REGIONAL_DISHES) {
    for (const c of m.associatedCuisines.split(",")) assert.ok(REGIONS.includes(c), `${m.name}: ${c}`);
    if (m.defaultSoup) assert.ok(cat.soups.some((s) => s.name === m.defaultSoup), m.defaultSoup);
    if (m.defaultSwallow) assert.ok(cat.swallows.some((s) => s.name === m.defaultSwallow), m.defaultSwallow);
    if (m.defaultProtein) assert.ok(cat.proteins.some((p) => p.name === m.defaultProtein), m.defaultProtein);
  }
});

test("every new dish and soup shows its own recipe, and its ingredient list hides nothing the recipe uses", () => {
  for (const d of [...REGIONAL_DISHES, ...REGIONAL_SOUPS]) {
    const g = getPreparationGuide(d.name);
    assert.equal(g.dishName, d.name);
    assert.ok(hasWrittenRecipe(d.name) && g.steps.length >= 4 && g.ingredients.length >= 5, d.name);
    for (const i of g.ingredients) assert.match(i, /^\d/, `${d.name}: "${i}" cannot be scaled`);
    for (const f of FOOD_GROUPS) {
      if (foundIn(avoidOf([f.label]), g.ingredients.join(", ")).length) assert.ok(foundIn(avoidOf([f.label]), d.ingredients).length, `${d.name}: ${f.label} is only in the recipe`);
    }
  }
});

test("beniseed is known by its other names", () => {
  const eka = cat.meals.find((m) => m.name.includes("(Eka)"))!;
  for (const f of ["sesame", "Beniseed", "Groundnut"]) assert.ok(mealConflicts(avoidOf([f]), eka, cat).length, f);
});

test("a stocked test kitchen has everything for every dish, each food once", () => {
  const names = catalogueIngredients(cat);
  // From an empty kitchen, and from one that already holds similar foods under other names.
  // The database gives the catalogue in any order, so the result must not depend on it.
  for (const [start, wanted] of [[[], names], [pantry, names], [[], [...names].reverse()], [pantry, [...names].reverse()], [pantry, [...names].sort()]] as const) {
    const have = start.map((x, i) => ({ id: `own${i}`, name: x.name, isAvailable: x.isAvailable }));
    const { add, restock } = testStock(wanted, have);
    add.forEach((a, i) => assert.ok(!add.some((b, j) => i < j && sameFood(a, b)), a));
    const kitchen = [...have.map((x) => ({ ...x, isAvailable: x.isAvailable || restock.includes(x.id) })), ...add.map((name, i) => ({ id: String(i), name, isAvailable: true }))];
    assert.deepEqual(testStock(wanted, kitchen), { add: [], restock: [] });
    assert.deepEqual(checkDishes(cat, kitchen).filter((d) => d.missing.length).map((d) => `${d.name}: ${d.missing}`), []);
  }
});

check("Tiv/Benue household with a groundnut allergy", () => home("Tiv/Benue", foods("Groundnut")), GROUNDNUT);
check("Edo household that avoids crayfish", () => home("Edo", foods("Crayfish and shellfish")), CRAYFISH);

test("every dish photo is in the app, has its credit, licence and source, and is not lent to a different dish", () => {
  for (const [key, p] of Object.entries(FOOD_PHOTOS)) {
    assert.ok(existsSync(`public${p.src}`), p.src);
    assert.ok(statSync(`public${smallPhoto(p.src)}`, { throwIfNoEntry: false })?.size, `${p.src} has no small copy: run node scripts/make-small-photos.mjs`);
    assert.ok(statSync(`public${smallPhoto(p.src)}`).size < 15_000, `${smallPhoto(p.src)} is too big for a list`);
    assert.ok(p.credit && p.license && p.source.startsWith("https://commons.wikimedia.org/wiki/File%3A"), key);
  }
  assert.equal(foodPhoto("Banga Rice")?.src, "/food/banga-rice-0.webp");
  assert.equal(foodPhoto("Eba + Banga Soup")?.src, "/food/banga-5.webp");
  assert.equal(foodPhoto("Boiled Yam + Beniseed Sauce (Nyam Kpee)"), null);
});
