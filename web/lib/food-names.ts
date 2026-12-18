// Telling when two labels name the same foodstuff. Kept apart from the rest so the shopping engine can use it too.

// Words that describe a food without changing what it is ("Fresh Tomatoes" is still tomatoes).
const DESCRIBERS = new Set(["fresh", "ground", "dry", "dried", "pure", "red", "peeled", "whole", "big", "small", "large", "local", "nigerian", "bleached", "crushed", "sliced", "chopped", "raw", "boiled", "fried", "cooked"]);
// Words in front that make it a different food: garden eggs are not eggs, spring onions are not onions.
const DIFFERENT = new Set(["garden", "spring", "smoked", "stock", "locust", "bell", "soup", "sweet", "irish", "water", "cameroon", "alligator", "negro",
  "palm", "vegetable", "groundnut", "coconut", "olive", "scent", "bitter", "uziza", "utazi", "curry", "tomato", "suya", "melon", "bush", "guinea", "cat"]);
// Words at the end that only say what form it comes in ("Yam Tubers" is yam).
const FORMS = new Set(["tuber", "blend", "mix", "cube", "sachet", "pack", "bag"]);

function singular(w: string): string {
  if (w.length <= 3) return w;
  if (w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.endsWith("oes")) return w.slice(0, -2);
  if (/(ch|sh|ss|x)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

const words = (s: string): string[] => {
  const ws = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").split(" ").filter(Boolean).map(singular).filter((w) => !DESCRIBERS.has(w));
  while (ws.length > 1 && FORMS.has(ws[ws.length - 1])) ws.pop();
  return ws;
};

/** The names a label goes by: "Ugu Leaves (Fluted Pumpkin)" is also "Fluted Pumpkin"; "Spinach/Ugu" is spinach or ugu. */
function aliases(name: string): string[][] {
  const out: string[][] = [];
  const inside = [...name.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]);
  const outside = name.replace(/\([^)]*\)/g, " ");
  for (const part of [outside, ...inside]) for (const alt of part.split(/\/|&|,|\bor\b|\band\b/i)) {
    const ws = words(alt);
    if (ws.length) out.push(ws);
  }
  return out;
}

const endsWith = (long: string[], short: string[]) =>
  short.length <= long.length && short.every((w, i) => long[long.length - short.length + i] === w) &&
  !long.slice(0, long.length - short.length).some((w) => DIFFERENT.has(w));

/**
 * True when two labels are the same foodstuff: "Rice" and "Parboiled Rice", "Onions" and "Red Onions",
 * "Garri" and "Garri (Ijebu)". Matching is on the last words, the part of an English name that says what it is,
 * so "Pepper" does not match "Pepper Soup Spice".
 */
export function sameFood(a: string, b: string): boolean {
  const A = aliases(a), B = aliases(b);
  return A.some((x) => B.some((y) => endsWith(x, y) || endsWith(y, x)));
}

export const findFood = <T,>(name: string, list: T[], label: (t: T) => string): T | undefined => {
  const exact = list.find((t) => label(t).trim().toLowerCase() === name.trim().toLowerCase());
  return exact ?? list.find((t) => sameFood(label(t), name));
};
