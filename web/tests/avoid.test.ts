import assert from "node:assert/strict";
import { test } from "node:test";
import { avoidFrom, avoidOf, cleanFoods, drinkConflicts, foundIn, mealConflicts, safeHarmony, slotConflicts, UNKNOWN } from "../lib/avoid";
import * as seed from "../lib/data/seed";
import { alternativeDrink, findAlternativeMeal, generateWeekPlan, type PlanInput } from "../lib/engine/recommendation";
import { alignAccompaniments } from "../lib/engine/harmonizer";
import type { MealSlot } from "../lib/types";
import { cat, contents, CRAYFISH, foods, GROUNDNUT, home, pref } from "./household";

test("a Hausa/Fulani household mostly gets Hausa/Fulani food", () => {
  const plans = Array.from({ length: 50 }, () => generateWeekPlan(home("Hausa/Fulani")).filter((s) => s.mealPeriod !== "DRINK")).flat();
  const own = plans.filter((s) => cat.meals.find((m) => m.name === s.mealName)!.associatedCuisines.includes("Hausa")).length;
  assert.ok(own / plans.length > 0.5, `${Math.round((own / plans.length) * 100)}% Hausa/Fulani`);
});

test("swaps and drinks keep to the same foods", () => {
  for (const [f, bad] of [["Crayfish", CRAYFISH], ["Groundnut", GROUNDNUT], ["Soya", /soy/]] as const) {
    const input = home("Igbo", foods(f));
    for (const m of cat.meals) for (const period of ["BREAKFAST", "LUNCH", "DINNER"]) {
      const c = findAlternativeMeal(m.name, period, input);
      if (c) assert.doesNotMatch(contents({ mealName: c.meal.name, proteinName: c.selectedProtein, soupName: c.selectedSoup, swallowName: c.selectedSwallow, drinkName: null }), bad);
    }
    for (const d of cat.drinks) for (let i = 0; i < 20; i++) {
      const next = alternativeDrink(d.name, cat.drinks, input);
      if (next) assert.doesNotMatch(contents({ mealName: next, proteinName: null, soupName: null, swallowName: null, drinkName: next }), bad);
    }
  }
});

test("when nothing fits, the meal is left empty instead of breaking a choice", () => {
  const input = home("Yoruba", cat.meals.map((m) => pref("MEAL", m.name)).concat(cat.drinks.map((d) => pref("DRINK", d.name))));
  assert.deepEqual(generateWeekPlan(input), []);
  assert.equal(findAlternativeMeal("Yam Porridge (Asaro)", "LUNCH", input), null);
  assert.equal(alternativeDrink("Kunu Zaki", cat.drinks, input), null);
  const excluded = home("Yoruba", [], { exclusions: cat.meals.map((m) => ({ itemName: m.name })) as PlanInput["exclusions"] });
  assert.ok(generateWeekPlan(excluded).every((s) => s.mealPeriod === "DRINK"));
});

test("a locked meal is kept, unless it holds an avoided food", () => {
  const slot = (mealName: string) => ({ id: "1", planId: "1", dayOfWeek: 0, mealPeriod: "LUNCH", mealName, proteinName: null, soupName: null, swallowName: null, drinkName: null, isLocked: true, isCompleted: false }) as MealSlot;
  const lunch = (m: string) => generateWeekPlan(home("Yoruba", foods("Groundnut"), { existingSlots: [slot(m)] })).find((s) => s.dayOfWeek === 0 && s.mealPeriod === "LUNCH")!.mealName;
  assert.equal(lunch("Coconut Rice"), "Coconut Rice");
  assert.notEqual(lunch("Tuwo Masara + Miyan Geda (Groundnut Soup)"), "Tuwo Masara + Miyan Geda (Groundnut Soup)");
});

test("local names are understood, and look-alikes are not", () => {
  const hit = (food: string, text: string) => foundIn(avoidOf(cleanFoods([food])), text).length > 0;
  for (const [food, text] of [["Fish", "Okporoko and ugu"], ["Fish", "Smoked catfish"], ["Groundnut", "Suya spice (Yaji)"], ["peanuts", "kuli-kuli"], ["Milk", "Fura da nono"], ["Wheat", "Agege Bread"],
    ["Wheat", "Semovita"], ["Beef", "Shaki, ponmo"], ["Goat", "Isi ewu"], ["Egg", "fried eggs"], ["shrimps", "Ground crayfish"], ["seafood", "Titus"], ["seafood", "Prawns"], ["meat", "Fried chicken"], ["no crayfish please", "Ground crayfish"],
    ["Snails", "Snail (Igbin)"], ["okro", "Fresh okra"], ["tomatoes", "Fresh tomato"], ["Àmàlà", "Amala"], ["nuts", "Cashew"]]) assert.ok(hit(food, text), `${food} should match ${text}`);
  for (const [food, text] of [["Fish", "Ground crayfish"], ["Egg", "Garden egg sauce"], ["garden egg", "Fried eggs"], ["Milk", "Soya milk"], ["Milk", "Coconut milk"], ["Wheat", "Yam flour (elubo)"], ["Wheat", "Bean cakes"],
    ["Beef", "Goat meat"], ["Goat", "Beef"], ["Groundnut", "Coconut and tigernut"], ["Goat", "Chicken"], ["ham", "Graham"], ["Beef", "Chicken"]]) assert.ok(!hit(food, text), `${food} should not match ${text}`);
});

test("a dish that cannot be checked is not allowed", () => {
  const mystery = { name: "Mystery Pot", ingredients: "", description: "", defaultSoup: null, defaultSwallow: null };
  assert.deepEqual(mealConflicts(avoidOf(["Fish"]), mystery, cat), [UNKNOWN]);
  assert.deepEqual(drinkConflicts(avoidOf(["Milk"]), { name: "House special", ingredients: "" }), [UNKNOWN]);
  assert.deepEqual(mealConflicts(avoidOf([]), mystery, cat), []);
});

test("every catalogue dish and drink can be checked", () => {
  const any = avoidOf(["zzzz"]);
  assert.deepEqual(cat.meals.filter((m) => mealConflicts(any, m, cat).length).map((m) => m.name), []);
  assert.deepEqual(cat.drinks.filter((d) => drinkConflicts(any, d).length).map((d) => d.name), []);
});

test("pairings and saved plans are checked too", () => {
  const h = safeHarmony(avoidOf(["Crayfish and shellfish", "Goat"]), alignAccompaniments("Fufu"), cat);
  for (const s of h.recommendedSoups) assert.doesNotMatch(s.toLowerCase(), CRAYFISH);
  assert.ok(!h.recommendedProteins.some((p) => /goat/i.test(p)));
  const s = { mealPeriod: "LUNCH", mealName: "Coconut Rice", proteinName: "Goat Meat", soupName: null, swallowName: null, drinkName: null };
  assert.deepEqual(slotConflicts(avoidFrom(foods("Goat")), s, cat), ["Goat"]);
  assert.deepEqual(slotConflicts(avoidFrom([]), s, cat), []);
});

test("the starting kitchen leaves avoided foods out", () => {
  const kept = seed.DEFAULT_PANTRY_ITEMS.map((i) => i.name).filter((n) => !foundIn(avoidOf(["Groundnut", "Crayfish and shellfish", "Egg"]), n).length);
  assert.ok(kept.length > 30);
  assert.ok(!kept.some((n) => /crayfish|suya|yaji|eggs/i.test(n)));
});
