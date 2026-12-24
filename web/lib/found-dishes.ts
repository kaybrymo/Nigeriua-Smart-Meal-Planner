// Dishes found online, waiting for an administrator. Pure functions, used by the page and the server.
import type { Catalog } from "./types";

export type Found = { name: string; otherNames: string[]; source: "Wikipedia" | "Wikidata"; sourceUrl: string; wikidataId: string | null };

export const wikiLink = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
export const wikidataLink = (id: string) => `https://www.wikidata.org/wiki/${id}`;

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** One spelling for a dish name: "Ẹ̀gúsí soup" and "Egusi" are the same dish, and so are "Nigerian Jollof Rice" and "Jollof rice". */
export function dishKey(name: string): string {
  const k = plain(name);
  return k.replace(/^nigerian /, "").replace(/ soup$/, "") || k;
}

// The lists also hold people, places, drinks and plants. Their one-line description says which.
const NEVER_A_DISH = /\b(chefs?|restaurants?|restaurateurs?|cuisines?|cook ?books?|cooks?|company|companies|brands?|business\w*|persons?|people|writers?|authors?|entrepreneurs?|festivals?|films?|television|magazine|list of|lists of|drinks?|beverages?|beers?|wines?|liquors?|spirits?|breweries|brewery|utensils?|cookware|disambiguation|stubs?|templates?|by ethnicity)\b/i;
// "Species of plant" is not a dish, but "soup made from the leaves of a plant" is.
const RAW_FOOD = /\b(plants?|trees?|species|genus|markets?)\b/i;
const DISH_WORD = /\b(dish(es)?|foods?|meals?|soups?|stews?|porridges?|puddings?|snacks?|cakes?|breads?|pancakes?|dough|delicac(y|ies))\b/i;
/** Whether a listed page looks like a dish. The administrator still decides; this only keeps the obvious others out. */
export function isDish(title: string, description: string, isList = false): boolean {
  if (/^(category|list|template|file|portal):/i.test(title)) return false;
  const about = isList ? title.replace(/\bcuisines?\b/gi, "") : `${title} , ${description}`;
  return !NEVER_A_DISH.test(about) && (!RAW_FOOD.test(about) || DISH_WORD.test(about));
}

/** Every name the catalogue already uses, whole and in its parts: "Pounded Yam + Egusi Soup" covers "Egusi". Hidden dishes count too. */
export function knownKeys(c: Catalog): Set<string> {
  const names = [...c.meals, ...c.soups, ...c.swallows, ...c.drinks, ...c.pepperSoups, ...c.proteins].map((x) => x.name);
  return new Set(names.flatMap((n) => [n, ...n.split(/[+&/(),]|\bwith\b|\band\b/i)]).map(dishKey).filter(Boolean));
}

/** The dishes worth saving: not in the catalogue under any of their names, and not found before. */
export function newDishes(found: Found[], known: Set<string>, seenNames: Set<string>, seenIds: Set<string>): Found[] {
  const taken = new Set([...known, ...seenNames]);
  return found.filter((f) => {
    const keys = [f.name, ...f.otherNames].map(dishKey).filter(Boolean);
    const own = dishKey(f.name);
    if (!own || f.name.length > 120 || keys.some((k) => taken.has(k)) || (f.wikidataId && seenIds.has(f.wikidataId))) return false;
    taken.add(own);
    return true;
  });
}

/**
 * The categories an approved dish can go in. "Swallow" is left out: the planner pairs those with a soup of its own choice,
 * so what the household would eat is not the list the administrator checked.
 */
export const approvalCategories = (c: Pick<Catalog, "meals">): string[] => [...new Set([...c.meals.map((m) => m.category), "Soup & Stew", "Meat & Fish", "Snack", "Salad"])].filter((x) => x && x !== "Swallow").sort();

const VAGUE = /^(etc|and more|others?|various|unknown|not sure|n ?a|none|tbd|to be added|ingredients?|spices|vegetables?|meat|protein)$/;
/** Reads a typed ingredient list. `problem` says in plain words why it cannot be used yet. */
export function readIngredients(typed: string): { items: string[]; problem: string | null } {
  const items = [...new Map(typed.split(/[,;\n]/).map((x) => x.trim().replace(/\s+/g, " ").replace(/\.$/, "")).filter(Boolean).map((x) => [plain(x) || x, x])).values()];
  const vague = items.find((x) => VAGUE.test(plain(x)) || !/[a-z]{2}/i.test(x));
  const problem = items.length < 2 ? "List every ingredient, separated by commas."
    : vague ? `“${vague}” is not clear enough. Name the exact food, so households that avoid it are protected.` : null;
  return { items, problem };
}
