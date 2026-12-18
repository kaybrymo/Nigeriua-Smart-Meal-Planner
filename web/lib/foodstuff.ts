// Helpers shared by the Shopping list and the Kitchen: telling when two names mean the same foodstuff,
// reading a typed or pasted list, and stepping amounts up and down. Pure functions, used on the phone and the server.

import { FOODSTUFF_SUGGESTIONS } from "./data/seed";
import { buildShoppingList, categorizeIngredient } from "./engine/shopping";
import type { PantryItem, ShoppingItem } from "./types";

export { sameFood, findFood } from "./food-names";
import { sameFood } from "./food-names";

// ---------- categories ----------
const SUGGEST = FOODSTUFF_SUGGESTIONS as Record<string, string[]>;
export const PANTRY_CATEGORIES = Object.keys(SUGGEST);

/** The Kitchen category for a foodstuff: from the common-items list when it is there, otherwise from its kind. */
export function pantryCategory(name: string): string {
  for (const [cat, list] of Object.entries(SUGGEST)) if (list.some((n) => sameFood(n, name))) return cat;
  const l = name.toLowerCase();
  switch (categorizeIngredient(name)) {
    case "Proteins & Seafood": return "Proteins & Fish";
    case "Vegetables & Fresh Produce": return "Vegetables & Greens";
    case "Staples, Tubers & Grains": return "Grains & Tubers";
    case "Spices, Seasonings & Oils": return /oil|salt/.test(l) ? "Oils & Condiments" : "Aromatics & Spices";
    case "Traditional Drinks & Beverages": return "Oils & Condiments";
    default: return "Other";
  }
}

/** One-tap buttons for the foodstuff bought most often. */
export const QUICK_ITEMS = ["Rice", "Garri", "Beans", "Palm Oil", "Vegetable Oil", "Onions", "Tomatoes", "Pepper", "Crayfish", "Yam", "Plantain", "Seasoning Cubes"];

// ---------- amounts ----------
// Units that take an "s" (or "es") when there is more than one.
const COUNTABLE: Record<string, string> = {
  portion: "portions", cup: "cups", tuber: "tubers", bag: "bags", pack: "packs", packet: "packets", tin: "tins", piece: "pieces", bunch: "bunches",
  bottle: "bottles", sachet: "sachets", crate: "crates", jar: "jars", bowl: "bowls", loaf: "loaves", derica: "derica", mudu: "mudu", paint: "paints",
  litre: "litres", liter: "liters", carton: "cartons", tray: "trays", heap: "heaps", wrap: "wraps", container: "containers", fish: "fish", kg: "kg", g: "g",
};
const SINGULAR = Object.fromEntries(Object.entries(COUNTABLE).map(([s, p]) => [p, s]));

/** Splits "2 cups" into 2 and "cups". A quantity with no number at the start counts as 1 with no unit. */
export function parseAmount(q: string): { n: number; unit: string; plain: boolean } {
  const m = q.trim().match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (!m) return { n: 1, unit: "", plain: !q.trim() || /^in stock$/i.test(q.trim()) };
  return { n: Number(m[1]), unit: m[2].trim(), plain: true };
}

const trimNumber = (n: number) => String(Math.round(n * 100) / 100);

export function formatAmount(n: number, unit: string): string {
  if (!unit) return trimNumber(n);
  const [first, ...rest] = unit.split(" ");
  const key = first.toLowerCase();
  const one = SINGULAR[key] ?? (COUNTABLE[key] ? key : null);
  if (!one || rest.length > 1) return `${trimNumber(n)} ${unit}`;
  const word = n === 1 ? one : COUNTABLE[one];
  return `${trimNumber(n)} ${[word, ...rest].join(" ")}`;
}

/** The quantity after one tap on + or –. Never goes below 1: running out is the "Finished" button's job. */
export function stepAmount(q: string, by: 1 | -1): string {
  const { n, unit, plain } = parseAmount(q);
  const next = Math.max(1, (plain ? n : 1) + by);
  return formatAmount(next, plain ? unit : "");
}

// ---------- typed or pasted lists ----------
const NUMBER_WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, half: 0.5 };
const UNIT_RE = "(kg|kgs|g|cups?|packs?|packets?|bags?|tins?|derica|mudu|bottles?|litres?|liters?|l|pieces?|pcs|tubers?|bunch(?:es)?|sachets?|crates?|loaf|loaves|jars?|cartons?|trays?|heaps?|wraps?)";
const LEAD = new RegExp(`^(\\d+(?:\\.\\d+)?|${Object.keys(NUMBER_WORDS).join("|")})\\s*(?:x\\s*)?(?:${UNIT_RE}\\b)?\\s*(?:of\\s+)?(.+)$`, "i");
const TRAIL = /^(.+?)\s*(?:x\s*(\d+)|\((\d+)\)|-\s*(\d+))$/i;

const tidyName = (s: string) => {
  const t = s.replace(/\s+/g, " ").trim().replace(/[.:;]+$/, "");
  return t.replace(/\b([a-z])/g, (c) => c.toUpperCase()).slice(0, 120);
};

export type ParsedItem = { name: string; quantity: string };

/**
 * Reads a list such as "rice, beans, 2 onions, palm oil" (commas, new lines or "and" between items)
 * into separate items with their amounts. The same food twice becomes one line.
 */
export function parseItemList(textIn: string): ParsedItem[] {
  const out: ParsedItem[] = [];
  const parts = textIn.split(/[,\n;]+|\s+\band\b\s+|\s+&\s+/i);
  for (let raw of parts) {
    raw = raw.replace(/^\s*(?:[-*•·]|\d+[.)])\s+/, "").trim();
    if (!raw) continue;
    let name = raw, quantity = "";
    const lead = raw.match(LEAD);
    if (lead && lead[3] && !/^\d/.test(lead[3])) {
      const n = NUMBER_WORDS[lead[1].toLowerCase()] ?? Number(lead[1]);
      const unit = lead[2] ? lead[2].toLowerCase().replace(/^l$/, "litre").replace(/^pcs$/, "pieces").replace(/^kgs$/, "kg") : "";
      name = lead[3];
      quantity = formatAmount(n, unit);
    } else {
      const trail = raw.match(TRAIL);
      if (trail) { name = trail[1]; quantity = trail[2] ?? trail[3] ?? trail[4]; }
    }
    name = tidyName(name);
    if (!name || name.length < 2) continue;
    const same = out.find((x) => sameFood(x.name, name));
    if (same) {
      // "rice, rice" is still one bag of rice; "2 onions, 3 onions" is five.
      const a = parseAmount(same.quantity || "1"), b = parseAmount(quantity || "1");
      if ((same.quantity || quantity) && a.unit === b.unit) same.quantity = formatAmount(a.n + b.n, a.unit);
      continue;
    }
    out.push({ name, quantity });
    if (out.length >= 40) break;
  }
  return out;
}

/** A shopping quantity that only counts meal portions says nothing about how much is in the kitchen. */
export const kitchenQuantity = (shoppingQuantity: string) => (!shoppingQuantity || /portion|^for /i.test(shoppingQuantity) ? "In Stock" : shoppingQuantity);

// ---------- filling the list from the week's meals ----------
type Need = { name: string; category: string; quantity: string; price: number };

/**
 * What "Fill from this week's meals" changes: items the meals need that are neither in the kitchen nor on the list
 * are added, and items still to buy that the kitchen already has are taken off. Bought items and items the
 * household added by hand are never taken off.
 */
export function planFill(
  slots: Parameters<typeof buildShoppingList>[0], meals: Parameters<typeof buildShoppingList>[1],
  shopping: Pick<ShoppingItem, "id" | "itemName" | "isPurchased" | "isCustom">[], pantry: Pick<PantryItem, "name" | "isAvailable">[],
): { add: Need[]; remove: string[]; kept: number } {
  const add: Need[] = [], remove: string[] = [];
  let kept = 0;
  const stocked = pantry.filter((p) => p.isAvailable);
  for (const need of buildShoppingList(slots, meals, [])) {
    const onList = shopping.filter((x) => sameFood(x.itemName, need.itemName));
    if (stocked.some((p) => sameFood(p.name, need.itemName))) {
      kept++;
      for (const x of onList) if (!x.isPurchased && !x.isCustom && !remove.includes(x.id)) remove.push(x.id);
    } else if (!onList.length && !add.some((a) => sameFood(a.name, need.itemName))) {
      add.push({ name: need.itemName, category: need.category, quantity: need.quantity, price: need.price });
    }
  }
  return { add, remove, kept };
}
