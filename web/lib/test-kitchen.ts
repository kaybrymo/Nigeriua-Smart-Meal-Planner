// The administrator's test kitchen: which foods to stock, and how ready each dish is. Pure functions, used by the page and the server.
import { GENERAL_METHOD, getPreparationGuide } from "./engine/harmonizer";
import { analyzePantryMatch } from "./engine/recommendation";
import { sameFood } from "./food-names";
import { foodPhoto } from "./food-photos";
import type { Catalog, PantryItem } from "./types";

const split = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const active = <T extends { isActive: boolean }>(list: T[]) => list.filter((x) => x.isActive);

/** Every food name the active catalogue uses. Two names can still mean one food; testStock settles that against the kitchen. */
export function catalogueIngredients(c: Catalog): string[] {
  const all = [
    ...active(c.meals).flatMap((m) => split(m.ingredients)), ...active(c.soups).flatMap((s) => split(s.ingredients)),
    ...active(c.swallows).map((s) => s.baseIngredient.trim()), ...active(c.drinks).flatMap((d) => split(d.ingredients)), ...active(c.proteins).map((p) => p.name.trim()),
  ].filter(Boolean);
  return [...new Map(all.map((name) => [name.toLowerCase(), name])).values()];
}

/** What to add to a kitchen, and which finished items to put back in stock, so that it holds all of `wanted`. */
export function testStock(wanted: string[], have: Pick<PantryItem, "id" | "name" | "isAvailable">[]): { add: string[]; restock: string[] } {
  const add: string[] = [], restock = new Set<string>();
  for (const name of wanted) {
    const same = have.filter((h) => sameFood(h.name, name));
    if (!same.length) { if (!add.some((x) => sameFood(x, name))) add.push(name); }
    else if (!same.some((h) => h.isAvailable)) restock.add(same[0].id);
  }
  return { add, restock: [...restock] };
}

export type DishKind = "Meals" | "Soups" | "Swallows" | "Drinks";
export type DishCheck = {
  id: string; kind: DishKind; name: string; cuisines: string; ingredients: string; photo: boolean;
  /** The title of the recipe the app shows, or null when it only has the general cooking method. */
  recipe: string | null; have: number; total: number; missing: string[];
};

/** Every active dish with what the app has for it: photo, recipe and how much of it is in the kitchen. */
export function checkDishes(c: Catalog, pantry: Pick<PantryItem, "name" | "isAvailable">[]): DishCheck[] {
  const row = (kind: DishKind, id: string, name: string, cuisines: string, ingredients: string): DishCheck => {
    const guide = getPreparationGuide(name, ingredients);
    const needs = split(ingredients);
    const matched = analyzePantryMatch(name, kind, ingredients, pantry).matchedIngredients;
    // The planner's matcher misses some names the kitchen treats as one food ("Peppers" and "Fresh pepper").
    const have = needs.filter((i) => matched.includes(i) || pantry.some((p) => p.isAvailable && sameFood(p.name, i)));
    return {
      id, kind, name, cuisines: split(cuisines).join(", "), ingredients, photo: !!foodPhoto(name),
      recipe: guide.category === GENERAL_METHOD ? null : guide.dishName, have: have.length, total: needs.length, missing: needs.filter((i) => !have.includes(i)),
    };
  };
  return [
    ...active(c.meals).map((m) => row("Meals", m.id, m.name, m.associatedCuisines, m.ingredients)),
    ...active(c.soups).map((s) => row("Soups", s.id, s.name, s.regionCuisine, s.ingredients)),
    ...active(c.swallows).map((s) => row("Swallows", s.id, s.name, "", s.baseIngredient)),
    ...active(c.drinks).map((d) => row("Drinks", d.id, d.name, d.regionCuisine, d.ingredients)),
  ];
}
