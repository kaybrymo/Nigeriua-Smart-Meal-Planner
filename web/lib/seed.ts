import type { Db } from "./db";
import { insertMany, newId } from "./db";
import { MEALS, SOUPS, SWALLOWS, PROTEINS, DRINKS, PEPPER_SOUPS } from "./data/seed";
import { ALL_DEMO_VENDORS, getInitialDemoInventory } from "./data/demo-vendors";

type Loose = Record<string, unknown>;

/** Mirrors the Android app's initializeDatabaseIfEmpty: catalog first, then demo vendors. */
export async function seedIfEmpty(d: Db): Promise<void> {
  // Insert by name with ON CONFLICT DO NOTHING, so dishes added to the app later also reach existing databases.
  const names = [...(MEALS as Loose[]), ...(SOUPS as Loose[])].map((m) => m.name);
  const meals = await d.one<{ n: string }>("SELECT ((SELECT count(*) FROM meals WHERE name = ANY($1)) + (SELECT count(*) FROM soups WHERE name = ANY($1)))::text AS n", [names]);
  if (meals && Number(meals.n) < names.length) {
    await insertMany(d, "meals",
      ["id", "name", "category", "description", "meal_periods", "associated_cuisines", "default_soup", "default_swallow", "default_protein", "ingredients"],
      (MEALS as Loose[]).map((m) => [newId(), m.name, m.category, m.description, m.mealPeriods, m.associatedCuisines, m.defaultSoup ?? null, m.defaultSwallow ?? null, m.defaultProtein ?? null, m.ingredients]));
    await insertMany(d, "soups", ["id", "name", "region_cuisine", "description", "ingredients"],
      (SOUPS as Loose[]).map((s) => [newId(), s.name, s.regionCuisine, s.description, s.ingredients]));
    await insertMany(d, "swallows", ["id", "name", "base_ingredient", "compatible_soups"],
      (SWALLOWS as Loose[]).map((s) => [newId(), s.name, s.baseIngredient, s.compatibleSoups]));
    await insertMany(d, "proteins", ["id", "name", "category"], (PROTEINS as Loose[]).map((p) => [newId(), p.name, p.category]));
    await insertMany(d, "drinks", ["id", "name", "type", "ingredients", "is_traditional", "region_cuisine"],
      (DRINKS as Loose[]).map((x) => [newId(), x.name, x.type, x.ingredients, x.isTraditional ?? true, x.regionCuisine]));
    await insertMany(d, "pepper_soups", ["id", "name", "protein_base", "suitable_pairings"],
      (PEPPER_SOUPS as Loose[]).map((p) => [newId(), p.name, p.proteinBase, p.suitablePairings]));
  }
  const vendors = await d.one<{ n: string }>("SELECT count(*)::text AS n FROM vendors WHERE is_demo");
  if (vendors && Number(vendors.n) === 0) await seedDemoVendors(d);
}

export async function seedDemoVendors(d: Db): Promise<void> {
  await insertMany(d, "vendors",
    ["id", "business_name", "contact_name", "phone", "email", "address", "market_hub", "city", "state", "pickup_available", "dispatch_available", "description", "specialties", "is_verified", "status", "is_demo"],
    (ALL_DEMO_VENDORS as Loose[]).map((v) => [v.id, v.businessName, v.contactName, v.phone, v.email, v.address, v.marketHub, v.city, v.state, v.pickupAvailable, v.dispatchAvailable, v.description, v.specialties, true, v.status, true]));
  await insertMany(d, "vendor_inventory",
    ["id", "vendor_id", "product_name", "category", "unit", "price", "stock_quantity", "minimum_order_quantity", "available", "description", "is_demo"],
    getInitialDemoInventory().map((i) => [i.id, i.vendorId, i.productName, i.category, i.unit, i.price, i.stockQuantity, i.minimumOrderQuantity, i.available, i.description, true]));
}
