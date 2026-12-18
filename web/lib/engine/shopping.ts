// Ported from MealRepository.kt / MarketplaceModels.kt: shopping list building and vendor matching.
import type { InventoryItem, Meal, MealSlot, ShoppingItem, Vendor, VendorMatch } from "../types";
import { DEMO_DISTANCES } from "../data/demo-vendors";
import { sameFood } from "../food-names";

const any = (s: string, words: string[]) => words.some((w) => s.includes(w));

export function categorizeIngredient(name: string): string {
  const l = name.toLowerCase();
  if (any(l, ["meat", "beef", "chicken", "turkey", "fish", "egg", "snail", "ponmo", "shaki", "liver", "prawn", "crayfish"])) return "Proteins & Seafood";
  if (any(l, ["pepper", "tomato", "onion", "spinach", "leaves", "ugwu", "shoko", "waterleaf", "okra", "pumpkin", "ewedu", "bitterleaf"])) return "Vegetables & Fresh Produce";
  if (any(l, ["rice", "bean", "yam", "plantain", "corn", "garri", "flour", "semovita", "bread", "fufu", "starch", "millet"])) return "Staples, Tubers & Grains";
  if (any(l, ["oil", "iru", "locust", "seasoning", "thyme", "curry", "salt", "ogiri", "cloves", "ginger", "garlic", "spice"])) return "Spices, Seasonings & Oils";
  if (any(l, ["zobo", "kunu", "juice", "drink", "tea", "milk", "coconut water"])) return "Traditional Drinks & Beverages";
  return "Household & Other";
}

export function estimateDefaultNigerianPrice(itemName: string): number {
  const l = itemName.toLowerCase();
  if (any(l, ["meat", "beef"])) return 3500;
  if (l.includes("goat")) return 4500;
  if (any(l, ["chicken", "turkey"])) return 3000;
  if (any(l, ["fish", "catfish", "titus"])) return 2200;
  if (l.includes("snail")) return 4000;
  if (l.includes("yam")) return 2500;
  if (l.includes("plantain")) return 1200;
  if (l.includes("rice")) return 2800;
  if (l.includes("bean")) return 1500;
  if (any(l, ["garri", "eba"])) return 800;
  if (l.includes("egusi")) return 1000;
  if (l.includes("ogbono")) return 1500;
  if (any(l, ["palm oil", "oil"])) return 1400;
  if (any(l, ["tomato", "pepper", "rodo"])) return 800;
  if (l.includes("onion")) return 600;
  if (any(l, ["spinach", "ugu", "leaf", "ewedu"])) return 400;
  if (l.includes("crayfish")) return 700;
  if (any(l, ["iru", "locust"])) return 300;
  if (l.includes("egg")) return 1500;
  if (any(l, ["soy milk", "drink", "zobo"])) return 600;
  return 750;
}

export type NewShoppingItem = Omit<ShoppingItem, "id" | "planId">;

/** Aggregates ingredients for the week, preserving purchased ticks, prices and custom items. */
export function buildShoppingList(slots: Pick<MealSlot, "mealPeriod" | "mealName" | "proteinName" | "soupName" | "swallowName" | "drinkName">[], meals: Meal[], existing: ShoppingItem[]): NewShoppingItem[] {
  const mealMap = new Map(meals.map((m) => [m.name, m]));
  // Keyed case-insensitively so "Goat meat" and "Goat Meat" become one line; the first spelling seen is kept.
  const agg = new Map<string, { name: string; count: number }>();
  const bump = (k: string) => {
    const key = k.trim().toLowerCase();
    const cur = agg.get(key);
    agg.set(key, { name: cur?.name ?? k.trim(), count: (cur?.count ?? 0) + 1 });
  };
  for (const s of slots) {
    if (s.mealPeriod === "DRINK") { bump(s.drinkName ?? s.mealName); continue; }
    const meal = mealMap.get(s.mealName);
    if (meal) meal.ingredients.split(",").map((i) => i.trim()).filter(Boolean).forEach(bump);
    else bump(s.mealName);
    if (s.proteinName) bump(s.proteinName);
    if (s.soupName) bump(`${s.soupName} condiments`);
    if (s.swallowName) bump(s.swallowName);
  }
  const purchased = new Set(existing.filter((e) => e.isPurchased).map((e) => e.itemName.toLowerCase()));
  const prices = new Map(existing.map((e) => [e.itemName.toLowerCase(), e.price]));
  const items: NewShoppingItem[] = [...agg.values()].map(({ name, count }) => {
    const raw = prices.get(name.toLowerCase()) ?? 0;
    return {
      category: categorizeIngredient(name), itemName: name, quantity: count > 1 ? `${count} portions` : "1 portion",
      isPurchased: purchased.has(name.toLowerCase()), isCustom: false, price: raw > 0 ? raw : estimateDefaultNigerianPrice(name),
    };
  });
  for (const c of existing.filter((e) => e.isCustom)) {
    // Something added by hand that the meals now need too stays one line, keeping its tick.
    const same = items.find((i) => !i.isCustom && sameFood(i.itemName, c.itemName));
    if (same) { same.isPurchased ||= c.isPurchased; continue; }
    items.push({ category: c.category, itemName: c.itemName, quantity: c.quantity, isPurchased: c.isPurchased, isCustom: true, price: c.price });
  }
  return items;
}

const has = (a: string, b: string) => a.toLowerCase().includes(b.toLowerCase());

/** Matches a shopping list against vendors. Partial matches are never labelled cheapest for the full list. */
export function matchVendors(list: ShoppingItem[], vendors: Vendor[], inventory: InventoryItem[], userState?: string, userCity?: string): VendorMatch[] {
  if (!list.length) return [];
  const active = vendors.filter((v) => v.status === "ACTIVE");
  let pool = active;
  if (userState && userState.toLowerCase() !== "all") {
    const inState = active.filter((v) => has(v.state, userState) || has(userState, v.state) || (!!userCity && has(v.city, userCity)));
    if (inState.length) pool = inState;
  }
  const raw: VendorMatch[] = pool.map((vendor) => {
    const stock = inventory.filter((i) => i.vendorId === vendor.id && i.available && i.stockQuantity > 0);
    const matchedItems: VendorMatch["matchedItems"] = [];
    const missingItems: ShoppingItem[] = [];
    for (const item of list) {
      const shop = item.itemName.toLowerCase().trim();
      const inv = stock.find((i) => {
        const p = i.productName.toLowerCase().trim();
        return p === shop || shop.includes(p) || p.includes(shop);
      });
      if (inv && inv.price > 0) matchedItems.push({ shoppingItem: item, inventoryItem: inv, calculatedPrice: inv.price });
      else missingItems.push(item);
    }
    const total = matchedItems.reduce((s, m) => s + m.calculatedPrice, 0);
    const sameState = !userState || has(vendor.state, userState) || has(userState, vendor.state);
    return {
      vendor, matchedItems, missingItems, totalEstimatedPrice: total,
      matchPercentage: Math.floor((matchedItems.length * 100) / list.length),
      isCompleteMatch: missingItems.length === 0,
      distanceKm: sameState ? DEMO_DISTANCES[vendor.id] ?? 3 : 120,
      isLowestCompletePrice: false, isLowestPartialPrice: false,
    };
  });
  const complete = raw.filter((r) => r.isCompleteMatch).map((r) => r.totalEstimatedPrice);
  const partial = raw.filter((r) => !r.isCompleteMatch && r.matchedItems.length).map((r) => r.totalEstimatedPrice);
  const lowC = complete.length ? Math.min(...complete) : null;
  const lowP = partial.length ? Math.min(...partial) : null;
  return raw
    .map((r) => ({ ...r, isLowestCompletePrice: r.isCompleteMatch && r.totalEstimatedPrice === lowC, isLowestPartialPrice: !r.isCompleteMatch && r.matchedItems.length > 0 && r.totalEstimatedPrice === lowP }))
    .sort((a, b) => Number(b.isCompleteMatch) - Number(a.isCompleteMatch) || b.matchPercentage - a.matchPercentage || a.totalEstimatedPrice - b.totalEstimatedPrice);
}

export const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;
