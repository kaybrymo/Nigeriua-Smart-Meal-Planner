// Ported from the Android app's RecommendationEngine.kt. Pure functions, usable on server or client.
import type { Drink, Exclusion, HistoryItem, Household, Meal, MealSlot, PantryItem, Preference, Protein, Soup, Swallow } from "../types";

export type PantryMatch = {
  dishName: string; dishType: string; matchPercentage: number;
  matchedIngredients: string[]; missingIngredients: string[]; canCookNow: boolean;
};
export type Candidate = {
  meal: Meal; score: number; selectedProtein: string | null; selectedSoup: string | null;
  selectedSwallow: string | null; pantryCoveragePct: number;
};

const STOP = ["fresh", "ground", "cooked", "paste", "seeds", "powder", "leaves", "style", "sliced", "with", "flour"];
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const eq = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const norm = (s: string) => s.replace(/ /g, "").replace(/\//g, "").toLowerCase();

export function analyzePantryMatch(dishName: string, dishType: string, ingredientsRaw: string, pantry: Pick<PantryItem, "name" | "isAvailable">[]): PantryMatch {
  if (!ingredientsRaw.trim() || pantry.length === 0) {
    return { dishName, dishType, matchPercentage: 0, matchedIngredients: [], missingIngredients: [], canCookNow: false };
  }
  const required = ingredientsRaw.split(",").map((s) => s.trim()).filter(Boolean);
  const available = pantry.filter((p) => p.isAvailable).map((p) => p.name.toLowerCase().trim());
  const matched: string[] = [];
  const missing: string[] = [];
  for (const req of required) {
    const reqLower = req.toLowerCase();
    const tokens = reqLower.replace(/[()/+]/g, " ").split(" ").map((t) => t.trim()).filter((t) => t.length > 2 && !STOP.includes(t));
    const found = available.some((p) => p.includes(reqLower) || reqLower.includes(p) || tokens.some((t) => p.includes(t) || t.includes(p)));
    (found ? matched : missing).push(req);
  }
  const pct = required.length ? Math.floor((matched.length / required.length) * 100) : 0;
  return { dishName, dishType, matchPercentage: pct, matchedIngredients: matched, missingIngredients: missing, canCookNow: pct >= 75 || missing.length <= 1 };
}

export function isLightBreakfastMeal(meal: Meal): boolean {
  const name = meal.name.toLowerCase();
  const cat = meal.category.toLowerCase();
  const has = (s: string) => name.includes(s);
  if (cat.includes("swallow") || has("amala") || has("fufu") || has("pounded yam") || has("eba") || has("tuwo") || has("banga soup") || has("cow leg")) return false;
  return has("pap") || has("akamu") || has("ogi") || has("custard") || has("bread") || has("toast") || has("oat") || has("cereal") ||
    has("golden morn") || has("egg sauce") || has("garden egg") || has("pancake") || has("tea") || has("salad") || has("moi moi") || has("akara") ||
    (has("boiled yam") && (has("egg") || has("sauce"))) || (has("boiled plantain") && (has("egg") || has("sauce"))) ||
    (has("porridge") && !has("heavy")) ||
    (meal.mealPeriods.split(",").map((p) => p.trim().toUpperCase()).includes("BREAKFAST") && !cat.includes("rice") && !cat.includes("swallow"));
}

export type ScoreCtx = {
  household: Household; preferences: Preference[]; exclusions: Exclusion[]; recentHistory: HistoryItem[];
  proteins: Protein[]; soups: Soup[]; swallows: Swallow[]; pantry: PantryItem[];
};

export function scoreCandidate(meal: Meal, period: string, ctx: ScoreCtx, alreadySelected: string[] = [], lightBreakfastInPantry = true): Candidate | null {
  const { household, preferences, exclusions, recentHistory, proteins, soups, swallows, pantry } = ctx;
  if (exclusions.some((e) => eq(e.itemName, meal.name))) return null;
  const pref = new Map(preferences.map((p) => [p.itemName, p.level]));
  const mealPref = pref.get(meal.name);
  if (mealPref === "NEVER") return null;
  const bad = (n: string) => pref.get(n) === "NEVER" || pref.get(n) === "AVOID";

  let score = 0;
  const allowed = meal.mealPeriods.split(",").map((p) => p.trim().toUpperCase());
  if (allowed.includes(period)) score += 30;
  else score -= period === "BREAKFAST" ? 100 : 20;

  if (period === "BREAKFAST") {
    const light = isLightBreakfastMeal(meal);
    if (lightBreakfastInPantry) score += light ? 80 : -1000;
    else if (light) score += 10;
  }

  const cuisines = meal.associatedCuisines.split(",").map((c) => c.trim());
  const primary = norm(household.primaryCuisine);
  const secondary = norm(household.secondaryCuisine);
  if (eq(household.primaryCuisine, "Mixed Nigerian")) {
    const langs = household.secondaryCuisine.split(",").map((s) => s.trim()).filter(Boolean);
    const matches = cuisines.some((mc) => langs.some((l) => norm(mc).includes(norm(l)) || norm(l).includes(norm(mc))));
    if (matches) score += 70;
    else if (cuisines.includes("Popular across Nigeria")) score += 20;
    else score -= 15;
  } else {
    const isPrimary = cuisines.some((mc) => norm(mc).includes(primary) || primary.includes(norm(mc)));
    const isSecondary = cuisines.some((mc) => norm(mc).includes(secondary) || secondary.includes(norm(mc)));
    if (isPrimary) score += 80;
    else if (isSecondary) score += 30;
    else if (cuisines.includes("Popular across Nigeria")) score += 15;
    else score -= 30;
  }

  if (mealPref === "FAVOURITE") score += 20;
  else if (mealPref === "PREFERRED") score += 12;
  else if (mealPref === "SOMETIMES") score += 5;
  else if (mealPref === "AVOID") score -= 100;

  score -= recentHistory.filter((h) => eq(h.mealName, meal.name)).length * 25;
  // Each repeat within the same week costs more, so one dish cannot fill the timetable.
  const repeats = alreadySelected.filter((n) => n === meal.name).length;
  score += repeats ? -45 * repeats : 10;

  let protein = meal.defaultProtein;
  if (protein) {
    const pp = pref.get(protein);
    if (pp === "FAVOURITE") score += 15;
    else if (pp === "PREFERRED") score += 8;
    else if (pp === "AVOID") score -= 40;
    else if (pp === "NEVER") {
      const valid = proteins.filter((p) => !bad(p.name));
      if (valid.length) { protein = pick(valid).name; score += 5; }
    }
  }

  let soup = meal.defaultSoup;
  let swallow = meal.defaultSwallow;
  if (eq(meal.category, "Swallow")) {
    const pC = household.primaryCuisine.toLowerCase();
    const sC = household.secondaryCuisine.toLowerCase();
    const culturalSoup = soups.find((s) => {
      const r = s.regionCuisine.toLowerCase();
      return (r.includes(pC) || pC.includes(r) || (pC.includes("mixed") && sC.includes(r))) && !bad(s.name);
    });
    if (culturalSoup && (soup == null || soup === "Egusi Soup")) { soup = culturalSoup.name; score += 15; }

    const culturalSwallows =
      pC.includes("yoruba") ? ["Amala (Yam Flour)", "Eba (Garri)", "Pounded Yam (Iyan)"] :
      pC.includes("igbo") ? ["Akpu (Fufu / Cassava)", "Pounded Yam (Iyan)", "Garri (Eba)"] :
      pC.includes("hausa") || pC.includes("fulani") ? ["Tuwo Shinkafa", "Tuwo Masara"] :
      pC.includes("urhobo") || pC.includes("isoko") || pC.includes("ijaw") ? ["Starch (Usi)", "Eba (Garri)"] :
      pC.includes("efik") || pC.includes("ibibio") ? ["Garri (Eba)", "Pounded Yam (Iyan)"] :
      pC.includes("edo") ? ["Pounded Yam (Iyan)", "Eba (Garri)"] : [];
    const culturalSwallow = culturalSwallows.find((n) => swallows.some((s) => eq(s.name, n)) && !bad(n));
    if (culturalSwallow && (swallow == null || swallow === "Eba (Garri)")) { swallow = culturalSwallow; score += 15; }

    if (swallow) {
      const sp = pref.get(swallow);
      if (sp === "FAVOURITE") score += 15;
      else if (sp === "PREFERRED") score += 8;
      else if (sp === "AVOID" || sp === "NEVER") {
        const fb = swallows.filter((s) => !bad(s.name));
        if (fb.length) swallow = pick(fb).name;
      }
    }
    if (soup) {
      const sp = pref.get(soup);
      if (sp === "FAVOURITE") score += 15;
      else if (sp === "PREFERRED") score += 8;
      else if (sp === "AVOID" || sp === "NEVER") {
        const fb = soups.filter((s) => !bad(s.name));
        if (fb.length) soup = pick(fb).name;
      }
    }
  }

  let coverage = 0;
  if (pantry.length) {
    const m = analyzePantryMatch(meal.name, meal.category, meal.ingredients, pantry);
    coverage = m.matchPercentage;
    if (coverage === 100) score += 70;
    else if (coverage >= 75) score += 45;
    else if (coverage >= 50) score += 25;
    else if (coverage < 25) score -= 15;
  }

  score += Math.floor(Math.random() * 6);
  return { meal, score, selectedProtein: protein, selectedSoup: soup, selectedSwallow: swallow, pantryCoveragePct: coverage };
}

export type PlanInput = ScoreCtx & { meals: Meal[]; drinks: Drink[]; existingSlots?: MealSlot[] };
export type NewSlot = Omit<MealSlot, "id" | "planId"> & { id?: string };

function lightBreakfastAvailable(meals: Meal[], pantry: PantryItem[]): boolean {
  const avail = pantry.filter((p) => p.isAvailable);
  if (!avail.length) return true;
  return meals.some((m) => isLightBreakfastMeal(m) && analyzePantryMatch(m.name, m.category, m.ingredients, avail).canCookNow);
}

function pickDrink(drinks: Drink[], ctx: ScoreCtx, served: string[]): string {
  const dp = new Map(ctx.preferences.filter((p) => p.category === "DRINK").map((p) => [p.itemName, p.level]));
  const eligible = drinks.filter((d) => !ctx.exclusions.some((e) => eq(e.itemName, d.name)) && dp.get(d.name) !== "NEVER" && dp.get(d.name) !== "AVOID");
  const unserved = eligible.filter((d) => !served.includes(d.name));
  const chosen = unserved.length ? pick(unserved) : eligible.length ? pick(eligible) : drinks.length ? pick(drinks) : null;
  return chosen?.name ?? "Zobo";
}

/** Generates meal slots. `days` limits generation to specific days; locked slots are always kept. */
export function generateWeekPlan(input: PlanInput, days: number[] = [0, 1, 2, 3, 4, 5, 6]): NewSlot[] {
  const meals = input.meals.filter((m) => m.isActive);
  const drinks = input.drinks.filter((d) => d.isActive);
  const ctx: ScoreCtx = { ...input, proteins: input.proteins.filter((p) => p.isActive), soups: input.soups.filter((s) => s.isActive), swallows: input.swallows.filter((s) => s.isActive) };
  const existing = input.existingSlots ?? [];
  const out: NewSlot[] = [];
  const selectedMeals: string[] = [];
  const selectedDrinks: string[] = [];
  for (const s of existing) {
    const kept = s.isLocked || !days.includes(s.dayOfWeek);
    if (kept) { selectedMeals.push(s.mealName); if (s.drinkName) selectedDrinks.push(s.drinkName); }
  }
  const light = lightBreakfastAvailable(meals, input.pantry);

  for (const day of days) {
    for (const period of ["BREAKFAST", "LUNCH", "DINNER"]) {
      const locked = existing.find((s) => s.dayOfWeek === day && s.mealPeriod === period && s.isLocked);
      if (locked) { out.push(locked); continue; }
      const cands = meals.map((m) => scoreCandidate(m, period, ctx, selectedMeals, light)).filter((c): c is Candidate => !!c).sort((a, b) => b.score - a.score);
      let chosen: Candidate | null = cands.length ? pick(cands.slice(0, 3)) : null;
      if (!chosen && meals.length) {
        const fb = pick(meals);
        chosen = { meal: fb, score: 10, selectedProtein: fb.defaultProtein, selectedSoup: fb.defaultSoup, selectedSwallow: fb.defaultSwallow, pantryCoveragePct: 0 };
      }
      if (!chosen) continue;
      selectedMeals.push(chosen.meal.name);
      out.push({ dayOfWeek: day, mealPeriod: period, mealName: chosen.meal.name, proteinName: chosen.selectedProtein, soupName: chosen.selectedSoup, swallowName: chosen.selectedSwallow, drinkName: null, isLocked: false, isCompleted: false });
    }
    const lockedDrink = existing.find((s) => s.dayOfWeek === day && s.mealPeriod === "DRINK" && s.isLocked);
    if (lockedDrink) { out.push(lockedDrink); continue; }
    const drink = pickDrink(drinks, ctx, selectedDrinks);
    selectedDrinks.push(drink);
    out.push({ dayOfWeek: day, mealPeriod: "DRINK", mealName: drink, proteinName: null, soupName: null, swallowName: null, drinkName: drink, isLocked: false, isCompleted: false });
  }
  return out;
}

export function findAlternativeMeal(currentMealName: string, period: string, input: PlanInput, disallowed: string[] = []): Candidate | null {
  const cands = input.meals
    .filter((m) => m.isActive && !eq(m.name, currentMealName) && !disallowed.includes(m.name))
    .map((m) => scoreCandidate(m, period, input))
    .filter((c): c is Candidate => !!c)
    .sort((a, b) => b.score - a.score);
  if (cands[0]) return cands[0];
  const others = input.meals.filter((m) => !eq(m.name, currentMealName));
  if (!others.length) return null;
  const fb = pick(others);
  return { meal: fb, score: 10, selectedProtein: fb.defaultProtein, selectedSoup: fb.defaultSoup, selectedSwallow: fb.defaultSwallow, pantryCoveragePct: 0 };
}

export function alternativeDrink(current: string, drinks: Drink[], ctx: ScoreCtx): string {
  const pool = drinks.filter((d) => d.isActive && !eq(d.name, current));
  return pickDrink(pool, ctx, []);
}
