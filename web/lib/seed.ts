import type { Db } from "./db";
import { insertMany, newId } from "./db";
import { MEALS, SOUPS, SWALLOWS, PROTEINS, DRINKS, PEPPER_SOUPS } from "./data/seed";
import { ALL_DEMO_VENDORS, DEMO_VENDOR_1_ID, DEMO_VENDOR_2_ID, DEMO_VENDOR_3_ID, getInitialDemoInventory } from "./data/demo-vendors";

// Sample riders for the demo vendors, so testers can assign one without adding their own first. Phone numbers are placeholders.
const DEMO_RIDERS = [
  { id: "RIDER-DEMO-001", vendorId: DEMO_VENDOR_1_ID, name: "Musa Bello", phone: "0700 000 0101", vehicle: "Motorcycle", plate: "LAG 482 KJA", available: true },
  { id: "RIDER-DEMO-002", vendorId: DEMO_VENDOR_1_ID, name: "Chinedu Okafor", phone: "0700 000 0102", vehicle: "Tricycle (Keke)", plate: "LAG 219 EPE", available: true },
  { id: "RIDER-DEMO-003", vendorId: DEMO_VENDOR_1_ID, name: "Tunde Ajayi", phone: "0700 000 0103", vehicle: "Bicycle", plate: "", available: false },
  { id: "RIDER-DEMO-004", vendorId: DEMO_VENDOR_2_ID, name: "Ibrahim Sani", phone: "0700 000 0201", vehicle: "Motorcycle", plate: "ABJ 310 GWA", available: true },
  { id: "RIDER-DEMO-005", vendorId: DEMO_VENDOR_3_ID, name: "Emeka Nwosu", phone: "0700 000 0301", vehicle: "Motorcycle", plate: "RIV 117 PHC", available: true },
];

type Loose = Record<string, unknown>;

/** Changes whenever the seeded dish list or demo riders change, so the next start re-runs seeding. */
export const SEED_FINGERPRINT = JSON.stringify([
  [MEALS, SOUPS, SWALLOWS, PROTEINS, DRINKS, PEPPER_SOUPS].map((list) => (list as Loose[]).map((x) => x.name)),
  DEMO_RIDERS.map((r) => r.id),
]);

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
  const riders = await d.one<{ n: string }>("SELECT count(*)::text AS n FROM vendor_riders WHERE is_demo");
  if (riders && Number(riders.n) === 0) {
    await insertMany(d, "vendor_riders", ["id", "vendor_id", "name", "phone", "vehicle", "plate_number", "available", "is_demo"],
      DEMO_RIDERS.map((r) => [r.id, r.vendorId, r.name, r.phone, r.vehicle, r.plate, r.available, true]));
  }
}

export async function seedDemoVendors(d: Db): Promise<void> {
  await insertMany(d, "vendors",
    ["id", "business_name", "contact_name", "phone", "email", "address", "market_hub", "city", "state", "pickup_available", "dispatch_available", "description", "specialties", "is_verified", "status", "is_demo"],
    (ALL_DEMO_VENDORS as Loose[]).map((v) => [v.id, v.businessName, v.contactName, v.phone, v.email, v.address, v.marketHub, v.city, v.state, v.pickupAvailable, v.dispatchAvailable, v.description, v.specialties, true, v.status, true]));
  await insertMany(d, "vendor_inventory",
    ["id", "vendor_id", "product_name", "category", "unit", "price", "stock_quantity", "minimum_order_quantity", "available", "description", "is_demo"],
    getInitialDemoInventory().map((i) => [i.id, i.vendorId, i.productName, i.category, i.unit, i.price, i.stockQuantity, i.minimumOrderQuantity, i.available, i.description, true]));
}
