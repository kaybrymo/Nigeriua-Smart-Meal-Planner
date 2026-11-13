// Ported from the Android app's HouseholdRecipeScaler.kt.
import type { RecipePreparationGuide } from "./harmonizer";

export type ScaledIngredient = { originalText: string; scaledText: string };
export type CookingGuidance = {
  adultCount: number; childrenCount: number; targetServings: number; scaleMultiplier: number;
  recommendedPotSize: string; timeAdjustmentNote: string; liquidAdjustmentNote: string; batchCookingTips: string[];
};
export type ScaledRecipe = { guidance: CookingGuidance; scaledIngredients: ScaledIngredient[]; scaledSteps: string[] };

/** Adults eat 1.0 portion, children 0.65. */
export function effectiveServings(adults: number, children: number): number {
  const a = adults <= 0 ? 2 : adults;
  const k = children < 0 ? 0 : children;
  return Math.round((a + k * 0.65) * 10) / 10;
}

export function computeGuidance(adults = 2, children = 2, manualServings?: number): CookingGuidance {
  const target = manualServings ?? effectiveServings(adults, children);
  const base = { adultCount: adults, childrenCount: children, targetServings: target, scaleMultiplier: target / 4 };
  if (target <= 2.5) return { ...base,
    recommendedPotSize: "2.5 - 3.5 Litre Medium Pot / Skillet",
    timeAdjustmentNote: "Cooks faster (~5-10 mins quicker). Keep heat at medium to prevent sauce burning.",
    liquidAdjustmentNote: "Watch liquid closely: smaller surface area evaporates quickly. Start with 80% of water.",
    batchCookingTips: ["Ideal quick batch for 1-2 people.", "Stir gently to prevent mashing tender ingredients."] };
  if (target <= 4.5) return { ...base,
    recommendedPotSize: "4 - 5 Litre Standard Heavy-Bottom Pot",
    timeAdjustmentNote: "Standard cooking times as prescribed in recipe.",
    liquidAdjustmentNote: "Follow standard stock/water proportions.",
    batchCookingTips: ["Standard Nigerian family portion.", "Allows enough room for swallow turning (omorogun) without splatter."] };
  if (target <= 7) return { ...base,
    recommendedPotSize: "6 - 8 Litre Large Family Pot / Dutch Oven",
    timeAdjustmentNote: "Add ~10-15 minutes extra simmering time due to large volume of meat, tubers, and stock.",
    liquidAdjustmentNote: "Add warm water/stock in gradual stages so the bottom does not scorch while top heats up.",
    batchCookingTips: ["Turn swallow or thick soups in two batches if turning stick becomes too heavy.", "Ensure meat is layered at the bottom so aroma infuses the entire sauce.", "Yields enough for hearty dinner plus lunch portions next day."] };
  return { ...base,
    recommendedPotSize: "10+ Litre Giant Party / Feast Pot",
    timeAdjustmentNote: "Add 20-25 minutes extra cooking time. Boiling large batches takes longer to reach rolling bubble.",
    liquidAdjustmentNote: "Use full pre-measured hot stock. Keep extra boiled water on standby.",
    batchCookingTips: ["Feast/Extended family size portion.", "Use a large wooden spoon or two turning sticks for smooth, lump-free swallow.", "Brown meat in batches to avoid crowding the pan."] };
}

function parseFraction(s: string): number | null {
  const t = s.trim();
  if (t.includes("/")) {
    const [a, b] = t.split("/").map(Number);
    if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) return a / b;
  }
  const n = Number(t);
  return t !== "" && Number.isFinite(n) ? n : null;
}
function parseNumberOrRange(s: string): [number, number | null] | null {
  if (s.includes("-")) {
    const [a, b] = s.split("-");
    const p1 = parseFraction(a), p2 = parseFraction(b ?? "");
    if (p1 != null && p2 != null) return [p1, p2];
  }
  const single = parseFraction(s);
  return single == null ? null : [single, null];
}
function fmt(v: number): string {
  const r = Math.round(v * 2) / 2;
  return r % 1 === 0 ? String(r) : r.toFixed(1);
}

export function scaleIngredient(raw: string, multiplier: number): ScaledIngredient {
  const trimmed = raw.trim();
  const m = /^([\d./-]+)\s*([a-zA-Z]+)?\s*(.*)$/.exec(trimmed);
  if (!m || multiplier === 1) return { originalText: trimmed, scaledText: trimmed };
  const [, numStr, unit = "", rest] = m;
  const parsed = parseNumberOrRange(numStr);
  if (!parsed) return { originalText: trimmed, scaledText: trimmed };
  const qty = parsed[1] != null ? `${fmt(parsed[0] * multiplier)} - ${fmt(parsed[1] * multiplier)}` : fmt(parsed[0] * multiplier);
  let note = "";
  const u = unit.toLowerCase();
  if (u === "cups" && parsed[0] * multiplier >= 3) note = ` (~${((parsed[0] * multiplier) / 3.8).toFixed(1)} derica)`;
  else if (u === "tuber" || u === "tubers") note = ` (~${(parsed[0] * multiplier * 1.5).toFixed(1)} kg)`;
  return { originalText: trimmed, scaledText: [qty, unit, rest].filter(Boolean).join(" ") + note };
}

export function scaleRecipe(recipe: RecipePreparationGuide, adults = 2, children = 2, manualServings?: number): ScaledRecipe {
  const g = computeGuidance(adults, children, manualServings);
  return {
    guidance: g,
    scaledIngredients: recipe.ingredients.map((i) => scaleIngredient(i, g.scaleMultiplier)),
    scaledSteps: recipe.steps.map((step, idx) => {
      const low = step.toLowerCase();
      if (idx === 0 && (low.includes("pot") || low.includes("pan"))) return `${step} (${g.recommendedPotSize} recommended for ${g.targetServings} portions).`;
      if (g.targetServings >= 6 && low.includes("mins") && (low.includes("simmer") || low.includes("boil"))) return `${step} (Note: Large family volume takes ~5-10 mins extra to cook through evenly).`;
      return step;
    }),
  };
}
