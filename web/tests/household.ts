// Households, and the independent check of what is in their meals, shared by the tests.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as seed from "../lib/data/seed";
import { generateWeekPlan, type NewSlot, type PlanInput } from "../lib/engine/recommendation";
import { getPreparationGuide, GENERAL_METHOD } from "../lib/engine/harmonizer";
import type { Drink, Household, Meal, PantryItem, PepperSoup, Preference, Protein, Soup, Swallow } from "../lib/types";

export const PLANS = 200;
const rows = <T>(list: unknown): T[] => (list as object[]).map((r, i) => ({ id: String(i), isActive: true, defaultSoup: null, defaultSwallow: null, defaultProtein: null, ...r })) as T[];
export const cat = { meals: rows<Meal>(seed.MEALS), soups: rows<Soup>(seed.SOUPS), swallows: rows<Swallow>(seed.SWALLOWS), proteins: rows<Protein>(seed.PROTEINS), drinks: rows<Drink>(seed.DRINKS), pepperSoups: rows<PepperSoup>(seed.PEPPER_SOUPS) };
export const pantry = rows<PantryItem>(seed.DEFAULT_PANTRY_ITEMS).map((p) => ({ ...p, isAvailable: true }));
export const pref = (category: string, itemName: string, level = "NEVER") => ({ id: itemName, category, itemName, level }) as Preference;
const HERITAGE = seed.CUISINES.filter((c) => c !== "Mixed Nigerian" && c !== "Popular across Nigeria");

export const home = (primaryCuisine: string, preferences: Preference[] = [], extra: Partial<PlanInput> = {}): PlanInput => ({
  household: { primaryCuisine, secondaryCuisine: primaryCuisine === "Mixed Nigerian" ? HERITAGE.join(", ") : "Popular across Nigeria" } as Household,
  meals: cat.meals, drinks: cat.drinks, proteins: cat.proteins, soups: cat.soups, swallows: cat.swallows,
  preferences, exclusions: [], recentHistory: [], pantry: [], ...extra,
});
export const foods = (...f: string[]) => f.map((x) => pref("FOOD", x));

/** Everything the app says is in a planned meal. Written apart from lib/avoid.ts, so one can catch a mistake in the other. */
type Dish = Pick<NewSlot, "mealName" | "proteinName" | "soupName" | "swallowName" | "drinkName">;
const read = new Map<string, string>();
export function contents(s: Dish): string {
  const key = [s.mealName, s.proteinName, s.soupName, s.swallowName, s.drinkName].join("|");
  if (!read.has(key)) read.set(key, readContents(s));
  return read.get(key)!;
}
function readContents(s: Dish): string {
  const m = cat.meals.find((x) => x.name === s.mealName);
  const soups = [s.soupName, m?.defaultSoup].filter(Boolean);
  const recipe = getPreparationGuide(s.mealName, "-");
  return [s.mealName, s.proteinName, ...soups, s.swallowName, s.drinkName, m?.ingredients, m?.description,
    ...cat.soups.filter((x) => soups.includes(x.name)).map((x) => `${x.ingredients} ${x.description}`),
    ...cat.swallows.filter((x) => x.name === s.swallowName).map((x) => x.baseIngredient),
    ...cat.drinks.filter((x) => x.name === s.drinkName).map((x) => x.ingredients),
    ...(recipe.category === GENERAL_METHOD ? [] : recipe.ingredients)].join(" ; ").toLowerCase();
}
export const CRAYFISH = /cray\s?fish|prawn|shrimp|periwinkle|crab|snail|seafood|lobster|oyster/;
export const GROUNDNUT = /ground\s?nut|peanut|kuli|yaji|suya|gyada|geda|taushe|bambara/;

export function check(name: string, input: () => PlanInput, bad: RegExp | null, full = true) {
  test(`${PLANS} plans: ${name}`, () => {
    const found = new Set<string>();
    for (let i = 0; i < PLANS; i++) {
      // Half the plans are for a full kitchen, which steers what is picked.
      const plan = generateWeekPlan({ ...input(), pantry: i % 2 ? pantry : [] });
      if (full) assert.equal(plan.length, 28, "every meal of the week is filled");
      for (const s of plan) if (bad?.test(contents(s))) found.add(`${s.mealName} / ${s.proteinName}`);
    }
    assert.deepEqual([...found], []);
  });
}
