// "Ask the chef": what may be asked. Shared by the screens (to offer the buttons) and the server (to refuse the rest).
import { PROTEIN_PREP_STYLES, SOUPS_AND_STEWS } from "./data/kitchen-catalog";
import type { Catalog } from "./types";

export const DISH_KINDS = ["RECIPE", "SUBSTITUTION", "TIPS"] as const;
export type DishKind = (typeof DISH_KINDS)[number];

/** Lower case, without accents or a bracketed second name: "Egusi Soup (Melon Seed Soup)" is "egusi soup". */
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s*\([^()]*\)\s*$/, "").trim();

/** The catalogue's own spelling of a dish, or null when it is not in our catalogue. Only that spelling is ever sent on. */
export function chefDish(name: string, catalog: Catalog): string | null {
  const names = [
    ...[catalog.meals, catalog.soups, catalog.swallows, catalog.pepperSoups, catalog.proteins, catalog.drinks].flatMap((list) => (list as { name: string; isActive: boolean }[]).filter((x) => x.isActive).map((x) => x.name)),
    ...SOUPS_AND_STEWS.map((x) => x.name), ...PROTEIN_PREP_STYLES.map((x) => x.name),
  ];
  const wanted = plain(name);
  if (!wanted) return null;
  return names.find((n) => n === name.trim()) ?? names.find((n) => plain(n) === wanted) ?? null;
}
