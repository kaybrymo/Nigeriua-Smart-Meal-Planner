import "server-only";
import { insertMany, newId, tx, type Db } from "../db";
import { hashPassword, passwordProblem, verifyPassword } from "../auth";
import { avoidFrom, avoidOf, cleanFoods, foundIn, inWords, slotConflicts, type Avoid } from "../avoid";
import { CUISINES, DEFAULT_PANTRY_ITEMS } from "../data/seed";
import { alternativeDrink, fillPositions, findAlternativeMeal, generateWeekPlan, type NewSlot, type PlanInput } from "../engine/recommendation";
import { buildShoppingList, categorizeIngredient, estimateDefaultNigerianPrice, matchVendors, naira } from "../engine/shopping";
import { seedDemoVendors } from "../seed";
import { findFood, kitchenQuantity, pantryCategory } from "../foodstuff";
import { DAY_NAMES, RIDER_VEHICLES, type Household, type InventoryItem, type MealSlot, type Order, type OrderItem, type Preference, type SessionUser, type ShoppingItem, type Vendor } from "../types";
import { askGemini, encryptSecret } from "./gemini";
import { isDemoTester, loadCatalog, resolveVendor } from "./state";
import { finishWithdrawal, payoutProvider, WITHDRAW_MAX_KOBO, WITHDRAW_MIN_KOBO, withdrawableKobo } from "./payouts";
import { ALERT_PERIODS, isTime, localNow, alertMessage, alertTag, PERIOD_WORD } from "../cook-alerts";
import { pushToUser, todaysSlot } from "./cook-alerts";
import { MARKET_ACTIONS, MARKET_OFF_MESSAGE, MARKET_SETTING, marketEnabled } from "./features";
import { commissionOn, InsufficientFunds, moveMoney, nairaText, recordPlatformEarning, rewardSettings, toKobo, transferFee } from "./wallet";

export class ActionError extends Error {}
const fail = (msg: string): never => { throw new ActionError(msg); };

type P = Record<string, unknown>;
type Ctx = { d: Db; user: SessionUser; actingVendorId: string | null };
type Handler = (c: Ctx, p: P) => Promise<unknown>;

// ---------- input helpers ----------
const str = (p: P, k: string, max = 300): string => {
  const v = p[k];
  if (typeof v !== "string") return fail(`Missing ${k}.`);
  const t = v.trim();
  if (!t) return fail(`Please fill in ${k}.`);
  if (t.length > max) return fail(`${k} is too long.`);
  return t;
};
const optStr = (p: P, k: string, max = 500): string => (typeof p[k] === "string" ? (p[k] as string).trim().slice(0, max) : "");
const int = (p: P, k: string, min: number, max: number): number => {
  const n = Number(p[k]);
  if (!Number.isInteger(n) || n < min || n > max) return fail(`${k} must be between ${min} and ${max}.`);
  return n;
};
const num = (p: P, k: string, min: number, max: number): number => {
  const n = Number(p[k]);
  if (!Number.isFinite(n) || n < min || n > max) return fail(`${k} must be between ${min} and ${max}.`);
  return n;
};
const bool = (p: P, k: string, dflt = false): boolean => (typeof p[k] === "boolean" ? (p[k] as boolean) : dflt);
const oneOf = <T extends string>(p: P, k: string, allowed: readonly T[]): T => {
  const v = p[k];
  if (typeof v !== "string" || !allowed.includes(v as T)) return fail(`Invalid ${k}.`);
  return v as T;
};
/** An id the phone made for a row it created while offline, so resending the same change cannot add it twice. */
const clientId = (p: P): string => {
  const v = p.id;
  if (v == null) return newId();
  if (typeof v !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) return fail("Invalid id.");
  return v.toLowerCase();
};
/** The value a toggle should end at, when the phone sends it, so a toggle resent after a lost reply is not undone. */
const target = (p: P): boolean | null => (typeof p.value === "boolean" ? p.value : null);
const requireAdmin = (c: Ctx) => { if (c.user.role !== "admin") fail("Administrator access is required."); };

// ---------- shared plan helpers ----------
async function household(c: Ctx): Promise<Household> {
  const h = await c.d.one<Household>("SELECT * FROM households WHERE user_id = $1", [c.user.id]);
  return h ?? fail("Set up your household profile first.");
}

async function activePlanId(c: Ctx): Promise<string> {
  const p = await c.d.one<{ id: string }>("SELECT id FROM weekly_plans WHERE user_id = $1 AND is_active ORDER BY created_at DESC LIMIT 1", [c.user.id]);
  if (p) return p.id;
  return createPlan(c);
}

async function planInput(c: Ctx, h: Household, existing: MealSlot[] = []): Promise<PlanInput> {
  const { d, user } = c;
  const [cat, preferences, exclusions, recentHistory, pantry] = await Promise.all([
    loadCatalog(d),
    d.q("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [user.id]),
    d.q("SELECT id, item_name, reason, is_temporary_unavailable, created_at FROM meal_exclusions WHERE user_id = $1", [user.id]),
    d.q("SELECT * FROM meal_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 14", [user.id]),
    d.q("SELECT id, name, category, quantity, is_available, created_at FROM pantry_items WHERE user_id = $1", [user.id]),
  ]);
  return { household: h, meals: cat.meals, drinks: cat.drinks, proteins: cat.proteins, soups: cat.soups, swallows: cat.swallows, preferences, exclusions, recentHistory, pantry, existingSlots: existing } as unknown as PlanInput;
}

const SLOT_COLS = ["id", "plan_id", "day_of_week", "meal_period", "meal_name", "protein_name", "soup_name", "swallow_name", "drink_name", "is_locked", "is_completed"];
const slotRow = (planId: string, s: NewSlot) => [newId(), planId, s.dayOfWeek, s.mealPeriod, s.mealName, s.proteinName, s.soupName, s.swallowName, s.drinkName, s.isLocked, s.isCompleted];

async function rebuildShopping(c: Ctx, planId: string, input?: PlanInput): Promise<void> {
  const { d } = c;
  const [slots, existing, meals] = await Promise.all([
    d.q<MealSlot>("SELECT * FROM meal_slots WHERE plan_id = $1", [planId]),
    d.q<ShoppingItem>("SELECT * FROM shopping_list_items WHERE plan_id = $1", [planId]),
    input ? Promise.resolve(input.meals) : loadCatalog(d).then((x) => x.meals),
  ]);
  const items = buildShoppingList(slots, meals, existing);
  await d.run("DELETE FROM shopping_list_items WHERE plan_id = $1", [planId]);
  await insertMany(d, "shopping_list_items", ["id", "plan_id", "category", "item_name", "quantity", "is_purchased", "is_custom", "price"],
    items.map((i) => [newId(), planId, i.category, i.itemName, i.quantity, i.isPurchased, i.isCustom, i.price]));
}

// ---------- shopping list and kitchen, shared by several actions ----------
type NewEntry = { id: string; name: string; category: string; quantity: string; price?: number };

/** Items sent as a list: each needs a name; the id is the phone's own, so a resent change adds nothing twice. */
function entries(p: P, key: string, max = 60): NewEntry[] {
  const raw = Array.isArray(p[key]) ? (p[key] as unknown[]).slice(0, max) : [];
  return raw.filter((x): x is P => !!x && typeof x === "object").flatMap((x) => {
    const name = optStr(x, "name", 120);
    if (!name) return [];
    const price = x.price == null || x.price === "" ? undefined : Number(x.price);
    return [{ id: clientId(x), name, category: optStr(x, "category", 80), quantity: optStr(x, "quantity", 60), price: price != null && Number.isFinite(price) && price >= 0 ? price : undefined }];
  });
}
const ids = (p: P, key: string): string[] => (Array.isArray(p[key]) ? (p[key] as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 200) : []);

/**
 * Puts items on the shopping list. Something already there and not bought is left alone, something bought earlier
 * this week goes back on the list, and anything else is added.
 */
async function addToList(c: Ctx, planId: string, items: NewEntry[], isCustom = true): Promise<void> {
  if (!items.length) return;
  const list = await c.d.q<{ id: string; itemName: string; isPurchased: boolean }>("SELECT id, item_name, is_purchased FROM shopping_list_items WHERE plan_id = $1", [planId]);
  const rows: unknown[][] = [];
  for (const it of items) {
    if (list.some((x) => x.id === it.id)) continue;
    const same = findFood(it.name, list, (x) => x.itemName);
    if (same) { if (same.isPurchased) { await c.d.run("UPDATE shopping_list_items SET is_purchased = false WHERE id = $1", [same.id]); same.isPurchased = false; } continue; }
    rows.push([it.id, planId, it.category || categorizeIngredient(it.name), it.name, it.quantity || (isCustom ? "1" : "1 portion"), isCustom, it.price ?? estimateDefaultNigerianPrice(it.name)]);
    list.push({ id: it.id, itemName: it.name, isPurchased: false });
  }
  await insertMany(c.d, "shopping_list_items", ["id", "plan_id", "category", "item_name", "quantity", "is_custom", "price"], rows);
}

/** Puts items in the kitchen. Something already there is marked in stock again instead of added a second time. */
async function addToKitchen(c: Ctx, items: NewEntry[]): Promise<void> {
  if (!items.length) return;
  const have = await c.d.q<{ id: string; name: string; isAvailable: boolean }>("SELECT id, name, is_available FROM pantry_items WHERE user_id = $1", [c.user.id]);
  const rows: unknown[][] = [];
  for (const it of items) {
    if (have.some((x) => x.id === it.id)) continue;
    const same = findFood(it.name, have, (x) => x.name);
    if (same) { if (!same.isAvailable) { await c.d.run("UPDATE pantry_items SET is_available = true WHERE id = $1", [same.id]); same.isAvailable = true; } continue; }
    rows.push([it.id, c.user.id, it.name, it.category || pantryCategory(it.name), it.quantity || "In Stock"]);
    have.push({ id: it.id, name: it.name, isAvailable: true });
  }
  await insertMany(c.d, "pantry_items", ["id", "user_id", "name", "category", "quantity"], rows);
}

function mondayOf(date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

async function createPlan(c: Ctx): Promise<string> {
  const h = await household(c);
  const input = await planInput(c, h);
  const count = await c.d.one<{ n: number }>("SELECT count(*)::int AS n FROM weekly_plans WHERE user_id = $1", [c.user.id]);
  await c.d.run("UPDATE weekly_plans SET is_active = false WHERE user_id = $1", [c.user.id]);
  const planId = newId();
  await c.d.run("INSERT INTO weekly_plans (id, user_id, title, start_date) VALUES ($1,$2,$3,$4)", [planId, c.user.id, `Weekly Timetable (Week ${(count?.n ?? 0) + 1})`, mondayOf()]);
  await insertMany(c.d, "meal_slots", SLOT_COLS, generateWeekPlan(input).map((s) => slotRow(planId, s)));
  await rebuildShopping(c, planId, input);
  return planId;
}

async function regenerate(c: Ctx, days?: number[]): Promise<void> {
  const planId = await activePlanId(c);
  const h = await household(c);
  const existing = await c.d.q<MealSlot>("SELECT * FROM meal_slots WHERE plan_id = $1", [planId]);
  const input = await planInput(c, h, existing);
  const target = days ?? [0, 1, 2, 3, 4, 5, 6];
  const fresh = generateWeekPlan(input, target);
  await c.d.run("DELETE FROM meal_slots WHERE plan_id = $1 AND day_of_week = ANY($2)", [planId, target]);
  await insertMany(c.d, "meal_slots", SLOT_COLS, fresh.map((s) => slotRow(planId, s)));
  await rebuildShopping(c, planId, input);
}

async function ownSlot(c: Ctx, p: P): Promise<MealSlot> {
  const slot = await c.d.one<MealSlot>(
    "SELECT s.* FROM meal_slots s JOIN weekly_plans w ON w.id = s.plan_id WHERE s.id = $1 AND w.user_id = $2", [str(p, "slotId"), c.user.id]);
  return slot ?? fail("That meal is no longer on your plan.");
}

const NOTHING_FITS = "Nothing else on the menu fits your household's choices.";

/**
 * Replaces meals still to be cooked this week that hold something the household has just said it never eats. Where
 * nothing else fits, the meal is left empty. Every other meal stays exactly as it is.
 */
async function replaceUnsafeMeals(c: Ctx): Promise<{ replaced: number; empty: number }> {
  const plan = await c.d.one<{ id: string }>("SELECT id FROM weekly_plans WHERE user_id = $1 AND is_active ORDER BY created_at DESC LIMIT 1", [c.user.id]);
  if (!plan) return { replaced: 0, empty: 0 };
  const slots = await c.d.q<MealSlot>("SELECT * FROM meal_slots WHERE plan_id = $1", [plan.id]);
  const input = await planInput(c, await household(c), slots);
  const avoid = avoidFrom(input.preferences);
  const unsafe = slots.filter((s) => !s.isCompleted && slotConflicts(avoid, s, input).length);
  if (!unsafe.length) return { replaced: 0, empty: 0 };
  const fresh = fillPositions(input, unsafe.map((s) => ({ day: s.dayOfWeek, period: s.mealPeriod })));
  await c.d.run("DELETE FROM meal_slots WHERE plan_id = $1 AND id = ANY($2::text[])", [plan.id, unsafe.map((s) => s.id)]);
  await insertMany(c.d, "meal_slots", SLOT_COLS, fresh.map((s) => slotRow(plan.id, s)));
  await rebuildShopping(c, plan.id, input);
  return { replaced: fresh.length, empty: unsafe.length - fresh.length };
}

async function saveAvoidedFoods(c: Ctx, foods: string[]): Promise<void> {
  await c.d.run("DELETE FROM user_preferences WHERE user_id = $1 AND category = 'FOOD'", [c.user.id]);
  await insertMany(c.d, "user_preferences", ["id", "user_id", "category", "item_name", "level"], foods.map((n) => [newId(), c.user.id, "FOOD", n, "NEVER"]));
}
const names = (p: P, k: string, max = 40): string[] => (Array.isArray(p[k]) ? (p[k] as unknown[]).filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, max) : []);
/** The common staples, without anything the household never eats. */
const staplesFor = (avoid: Avoid) => (DEFAULT_PANTRY_ITEMS as { name: string; category: string; quantity?: string }[]).filter((i) => !foundIn(avoid, i.name).length);

/** Puts another dish or drink in a slot. When nothing fits, the slot is emptied if its dish must go, or kept as it was. */
async function swapMeal(c: Ctx, slot: MealSlot, mustGo = false): Promise<{ empty: boolean }> {
  const h = await household(c);
  const siblings = await c.d.q<MealSlot>("SELECT * FROM meal_slots WHERE plan_id = $1", [slot.planId]);
  const input = await planInput(c, h, siblings);
  const emptySlot = async () => {
    if (!mustGo && !slotConflicts(avoidFrom(input.preferences), slot, input).length) fail(`${NOTHING_FITS} You can relax them in your profile.`);
    await c.d.run("DELETE FROM meal_slots WHERE id = $1", [slot.id]);
    await rebuildShopping(c, slot.planId, input);
    return { empty: true };
  };
  if (slot.mealPeriod === "DRINK") {
    const drink = alternativeDrink(slot.drinkName ?? slot.mealName, input.drinks, input);
    if (!drink) return emptySlot();
    await c.d.run("UPDATE meal_slots SET meal_name = $2, drink_name = $2, is_completed = false WHERE id = $1", [slot.id, drink]);
  } else {
    const taken = siblings.filter((s) => s.id !== slot.id).map((s) => s.mealName);
    const alt = findAlternativeMeal(slot.mealName, slot.mealPeriod, input, taken) ?? findAlternativeMeal(slot.mealName, slot.mealPeriod, input);
    if (!alt) return emptySlot();
    await c.d.run("UPDATE meal_slots SET meal_name=$2, protein_name=$3, soup_name=$4, swallow_name=$5, is_completed=false WHERE id=$1",
      [slot.id, alt.meal.name, alt.selectedProtein, alt.selectedSoup, alt.selectedSwallow]);
  }
  await rebuildShopping(c, slot.planId, input);
  return { empty: false };
}

// ---------- vendor / order helpers ----------
async function myVendor(c: Ctx): Promise<Vendor> {
  const v = await resolveVendor(c.d, c.user, c.actingVendorId);
  return v ?? fail("Register your vendor business first.");
}

/** For changes to a vendor's own stock and profile, which demo testers must not make on shared demo data. */
async function myEditableVendor(c: Ctx): Promise<Vendor> {
  const v = await myVendor(c);
  if (isDemoTester(c.user, v)) fail("Demo vendor stock and details are shared, so only an administrator can change them. Register your own business to manage stock.");
  return v;
}

/** The user id a demo tester's order queries are limited to, or null when the vendor may see every order. */
const orderOwner = (c: Ctx, v: Vendor): string | null => (isDemoTester(c.user, v) ? c.user.id : null);

type NoteExtra = Partial<{ relatedOrderId: string; vendorName: string; vendorPhone: string; pickupLocation: string; dispatchName: string; dispatchPhone: string; dispatchReference: string; orderStatus: string; type: string }>;
async function notify(d: Db, userId: string, title: string, message: string, x: NoteExtra = {}): Promise<void> {
  await d.run(
    `INSERT INTO notifications (id, user_id, type, title, message, related_order_id, vendor_name, vendor_phone, pickup_location, dispatch_name, dispatch_phone, dispatch_reference, order_status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [newId(), userId, x.type ?? "ORDER_STATUS", title, message, x.relatedOrderId ?? null, x.vendorName ?? null, x.vendorPhone ?? null, x.pickupLocation ?? null, x.dispatchName ?? null, x.dispatchPhone ?? null, x.dispatchReference ?? null, x.orderStatus ?? null]);
}

const shortId = (id: string) => id.slice(-6).toUpperCase();
const ORDER_STATUSES = ["PENDING_VENDOR_ACCEPTANCE", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "DELIVERED", "COMPLETED", "REJECTED", "CANCELLED"] as const;
const CLOSED = ["DELIVERED", "COMPLETED", "REJECTED", "CANCELLED"];

async function loadMatches(c: Ctx, stateFilter?: string) {
  const planId = await activePlanId(c);
  const h = await household(c);
  const [list, vendors, inventory] = await Promise.all([
    c.d.q<ShoppingItem>("SELECT * FROM shopping_list_items WHERE plan_id = $1 AND NOT is_purchased", [planId]),
    c.d.q<Vendor>("SELECT * FROM vendors WHERE status = 'ACTIVE'"),
    c.d.q<InventoryItem>("SELECT * FROM vendor_inventory WHERE available AND stock_quantity > 0"),
  ]);
  return { h, matches: matchVendors(list, vendors, inventory, stateFilter ?? h.state, h.city) };
}

const CATALOG = {
  meal: { table: "meals", cols: ["name", "category", "description", "meal_periods", "associated_cuisines", "default_soup", "default_swallow", "default_protein", "ingredients"], nullable: ["default_soup", "default_swallow", "default_protein"] },
  soup: { table: "soups", cols: ["name", "region_cuisine", "description", "ingredients"], nullable: [] },
  swallow: { table: "swallows", cols: ["name", "base_ingredient", "compatible_soups"], nullable: [] },
  protein: { table: "proteins", cols: ["name", "category"], nullable: [] },
  drink: { table: "drinks", cols: ["name", "type", "ingredients", "region_cuisine"], nullable: [] },
  pepperSoup: { table: "pepper_soups", cols: ["name", "protein_base", "suitable_pairings"], nullable: [] },
} as const;
const camel = (k: string) => k.replace(/_([a-z])/g, (_, ch: string) => ch.toUpperCase());

const HOUSEHOLD_FIELDS = (p: P) => ({
  name: str(p, "name", 80),
  adultCount: int(p, "adultCount", 1, 30),
  childrenCount: int(p, "childrenCount", 0, 30),
  primaryCuisine: str(p, "primaryCuisine", 60),
  secondaryCuisine: str(p, "secondaryCuisine", 200),
  state: str(p, "state", 60),
  city: str(p, "city", 60),
  phone: optStr(p, "phone", 30),
});

/** A new household has to choose: one cuisine, or at least two for a mixed home. */
function checkCuisine(primary: string, secondary: string): void {
  const heritage = CUISINES.filter((x) => x !== "Mixed Nigerian" && x !== "Popular across Nigeria");
  if (primary !== "Mixed Nigerian" && !heritage.includes(primary)) fail("Choose the cuisine your household eats.");
  if (primary === "Mixed Nigerian" && new Set(secondary.split(",").map((s) => s.trim()).filter((s) => heritage.includes(s))).size < 2) fail("Choose at least two cuisines.");
}

// ---------- handlers ----------
/**
 * Money that follows an order's status: a paid order's money is released to the vendor when the order
 * is completed, and returned to the shopper when the vendor declines it. Each step runs at most once.
 */
async function settleOrderMoney(d: Db, orderId: string, status: string): Promise<void> {
  const o = await d.one<{ userId: string; paidKobo: number; paymentStatus: string; vendorBusinessName: string; vendorUserId: string | null }>(
    "SELECT r.user_id, r.paid_kobo::float8 AS paid_kobo, r.payment_status, r.vendor_business_name, v.user_id AS vendor_user_id FROM shopping_requests r JOIN vendors v ON v.id = r.vendor_id WHERE r.id = $1", [orderId]);
  if (!o || o.paymentStatus !== "PAID" || o.paidKobo <= 0) return;
  const no = `#ORD-${shortId(orderId)}`;
  if ((status === "COMPLETED" || status === "DELIVERED") && o.vendorUserId) {
    const s = await rewardSettings(d);
    const commission = Math.min(o.paidKobo, commissionOn(o.paidKobo, s.commissionBps));
    const net = o.paidKobo - commission;
    if (net > 0) {
      const desc = commission ? `Payment for order ${no} (${nairaText(o.paidKobo)} less ${s.commissionBps / 100}% commission)` : `Payment received for order ${no}`;
      await moveMoney(d, o.vendorUserId, net, "ORDER_PAYOUT", desc, { reference: `ORDER-${orderId}-payout`, orderId });
    }
    await recordPlatformEarning(d, "COMMISSION", commission, `ORDER-${orderId}-commission`, `${s.commissionBps / 100}% commission on order ${no}`, { orderId });
    await d.run("UPDATE shopping_requests SET payment_status = 'PAID_OUT', commission_kobo = $2 WHERE id = $1", [orderId, commission]);
    await notify(d, o.vendorUserId, "Payment released", `${nairaText(net)} for Order ${no} is now in your wallet${commission ? ` (${nairaText(o.paidKobo)} less ${nairaText(commission)} platform commission)` : ""}.`, { type: "SYSTEM", relatedOrderId: orderId });
  } else if (status === "REJECTED") {
    await moveMoney(d, o.userId, o.paidKobo, "ORDER_REFUND", `Refund for declined order ${no}`, { reference: `ORDER-${orderId}-refund`, orderId });
    await d.run("UPDATE shopping_requests SET payment_status = 'REFUNDED' WHERE id = $1", [orderId]);
    await notify(d, o.userId, "Refund issued", `${o.vendorBusinessName} declined Order ${no}, so ${nairaText(o.paidKobo)} has been returned to your wallet.`, { type: "SYSTEM", relatedOrderId: orderId });
  }
}

export const handlers: Record<string, Handler> = {
  // Household & onboarding
  async completeOnboarding(c, p) {
    const f = HOUSEHOLD_FIELDS({ ...p, secondaryCuisine: optStr(p, "secondaryCuisine", 200) || "Popular across Nigeria" });
    checkCuisine(f.primaryCuisine, f.secondaryCuisine);
    const existing = await c.d.one<{ id: string }>("SELECT id FROM households WHERE user_id = $1", [c.user.id]);
    if (existing) {
      await c.d.run("UPDATE households SET name=$2, adult_count=$3, children_count=$4, primary_cuisine=$5, secondary_cuisine=$6, state=$7, city=$8, phone=$9 WHERE user_id=$1",
        [c.user.id, f.name, f.adultCount, f.childrenCount, f.primaryCuisine, f.secondaryCuisine, f.state, f.city, f.phone]);
    } else {
      await c.d.run("INSERT INTO households (id, user_id, name, adult_count, children_count, primary_cuisine, secondary_cuisine, state, city, phone) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
        [newId(), c.user.id, f.name, f.adultCount, f.childrenCount, f.primaryCuisine, f.secondaryCuisine, f.state, f.city, f.phone]);
    }
    await insertMany(c.d, "user_preferences", ["id", "user_id", "category", "item_name", "level"],
      names(p, "favourites").map((n) => [newId(), c.user.id, "MEAL", n.trim().slice(0, 120), "FAVOURITE"]));
    const never = cleanFoods(names(p, "avoid"));
    if (Array.isArray(p.avoid)) await saveAvoidedFoods(c, never);
    const pantryCount = await c.d.one<{ n: number }>("SELECT count(*)::int AS n FROM pantry_items WHERE user_id = $1", [c.user.id]);
    if (bool(p, "stockPantry") && !pantryCount?.n) {
      await insertMany(c.d, "pantry_items", ["id", "user_id", "name", "category", "quantity"],
        staplesFor(avoidOf(never)).map((i) => [newId(), c.user.id, i.name, i.category, i.quantity ?? "In Stock"]));
    }
    await c.d.run("UPDATE users SET onboarded = true WHERE id = $1", [c.user.id]);
    await createPlan(c);
    await notify(c.d, c.user.id, "Welcome to your meal planner", `Your first weekly timetable for the ${f.name} household is ready.`, { type: "SYSTEM" });
  },
  async updateHousehold(c, p) {
    const f = HOUSEHOLD_FIELDS(p);
    const n = await c.d.run("UPDATE households SET name=$2, adult_count=$3, children_count=$4, primary_cuisine=$5, secondary_cuisine=$6, state=$7, city=$8, phone=$9 WHERE user_id=$1",
      [c.user.id, f.name, f.adultCount, f.childrenCount, f.primaryCuisine, f.secondaryCuisine, f.state, f.city, f.phone]);
    if (!n) fail("Set up your household profile first.");
  },
  /** The foods this household never eats. Meals already planned that hold one are replaced straight away. */
  async setAvoidedFoods(c, p) {
    if (!Array.isArray(p.foods)) fail("Choose the foods to leave out.");
    await saveAvoidedFoods(c, cleanFoods(names(p, "foods")));
    return replaceUnsafeMeals(c);
  },
  async setPreference(c, p) {
    const category = oneOf(p, "category", ["MEAL", "PROTEIN", "SOUP", "SWALLOW", "DRINK"]);
    const itemName = str(p, "itemName", 120);
    if (p.level == null || p.level === "") {
      await c.d.run("DELETE FROM user_preferences WHERE user_id=$1 AND category=$2 AND item_name=$3", [c.user.id, category, itemName]);
      return;
    }
    const level = oneOf(p, "level", ["FAVOURITE", "PREFERRED", "SOMETIMES", "AVOID", "NEVER"]);
    await c.d.run(
      "INSERT INTO user_preferences (id, user_id, category, item_name, level) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (user_id, category, item_name) DO UPDATE SET level = EXCLUDED.level",
      [newId(), c.user.id, category, itemName, level]);
    if (level === "NEVER") return replaceUnsafeMeals(c);
  },
  async removeExclusion(c, p) {
    await c.d.run("DELETE FROM meal_exclusions WHERE id = $1 AND user_id = $2", [str(p, "id"), c.user.id]);
  },
  async updateProfile(c, p) {
    await c.d.run("UPDATE users SET name = $2 WHERE id = $1", [c.user.id, str(p, "name", 80)]);
  },
  async changePassword(c, p) {
    const current = typeof p.current === "string" ? p.current : "";
    const next = typeof p.next === "string" ? p.next : "";
    const problem = passwordProblem(next);
    if (problem) fail(problem);
    const row = await c.d.one<{ passwordHash: string }>("SELECT password_hash FROM users WHERE id = $1", [c.user.id]);
    if (!row || !(await verifyPassword(current, row.passwordHash))) fail("Your current password is incorrect.");
    await c.d.run("UPDATE users SET password_hash = $2 WHERE id = $1", [c.user.id, await hashPassword(next)]);
  },

  async setGeminiKey(c, p) {
    const key = typeof p.key === "string" ? p.key.trim() : "";
    if (key.length < 20 || key.length > 200 || /\s/.test(key)) fail("That does not look like a Gemini API key. Copy the whole key from Google AI Studio.");
    const reply = await askGemini("Reply with the single word: ready", key);
    if (!reply) fail("Google did not accept this key. Check that you copied it fully and that it is a Gemini API key from Google AI Studio.");
    await c.d.run("UPDATE users SET gemini_key_enc = $2 WHERE id = $1", [c.user.id, encryptSecret(key)]);
  },
  async removeGeminiKey(c) {
    await c.d.run("UPDATE users SET gemini_key_enc = NULL WHERE id = $1", [c.user.id]);
  },

  // Weekly plan
  async regenerateWeek(c) { await regenerate(c); },
  async newWeek(c) { await createPlan(c); },
  async regenerateDay(c, p) { await regenerate(c, [int(p, "day", 0, 6)]); },
  async changeMeal(c, p) { return swapMeal(c, await ownSlot(c, p)); },
  /** Tries again to fill a meal that was left empty, or that holds something the household never eats. */
  async fillSlot(c, p) {
    const planId = await activePlanId(c);
    const day = int(p, "day", 0, 6);
    const period = oneOf(p, "period", ["BREAKFAST", "LUNCH", "DINNER", "DRINK"]);
    const slots = await c.d.q<MealSlot>("SELECT * FROM meal_slots WHERE plan_id = $1", [planId]);
    const input = await planInput(c, await household(c), slots);
    const avoid = avoidFrom(input.preferences);
    const here = slots.filter((s) => s.dayOfWeek === day && s.mealPeriod === period);
    if (here.some((s) => s.isCompleted || !slotConflicts(avoid, s, input).length)) return { empty: false };
    const fresh = fillPositions(input, [{ day, period }]);
    if (!fresh.length) fail(`${NOTHING_FITS} You can relax them in your profile.`);
    if (here.length) await c.d.run("DELETE FROM meal_slots WHERE plan_id = $1 AND id = ANY($2::text[])", [planId, here.map((s) => s.id)]);
    await insertMany(c.d, "meal_slots", SLOT_COLS, fresh.map((s) => slotRow(planId, s)));
    await rebuildShopping(c, planId, input);
    return { empty: false };
  },
  async assignMeal(c, p) {
    const planId = await activePlanId(c);
    const day = int(p, "day", 0, 6);
    const period = oneOf(p, "period", ["BREAKFAST", "LUNCH", "DINNER"]);
    const mealName = str(p, "mealName", 160);
    const drink = optStr(p, "drinkName", 120);
    const wanted: NewSlot = {
      dayOfWeek: day, mealPeriod: period, mealName, proteinName: optStr(p, "proteinName", 120) || null, soupName: optStr(p, "soupName", 120) || null,
      swallowName: optStr(p, "swallowName", 120) || null, drinkName: null, isLocked: true, isCompleted: false,
    };
    const [preferences, cat] = await Promise.all([
      c.d.q<Preference>("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [c.user.id]), loadCatalog(c.d)]);
    const avoid = avoidFrom(preferences);
    for (const [name, s] of [[mealName, wanted], ...(drink ? [[drink, { ...wanted, mealPeriod: "DRINK", mealName: drink, drinkName: drink }]] : [])] as [string, NewSlot][]) {
      const why = slotConflicts(avoid, s, cat);
      if (why.length) fail(`${name} was not added. It has ${inWords(why)}, and your household's choices leave that out.`);
    }
    await c.d.run("DELETE FROM meal_slots WHERE plan_id=$1 AND day_of_week=$2 AND meal_period=$3", [planId, day, period]);
    await insertMany(c.d, "meal_slots", SLOT_COLS, [slotRow(planId, wanted)]);
    if (drink) await c.d.run("UPDATE meal_slots SET meal_name=$3, drink_name=$3 WHERE plan_id=$1 AND day_of_week=$2 AND meal_period='DRINK'", [planId, day, drink]);
    await rebuildShopping(c, planId);
  },
  async toggleLock(c, p) {
    const s = await ownSlot(c, p);
    await c.d.run("UPDATE meal_slots SET is_locked = NOT is_locked WHERE id = $1", [s.id]);
  },
  async markUnavailable(c, p) {
    const s = await ownSlot(c, p);
    await c.d.run("INSERT INTO meal_exclusions (id, user_id, item_name, reason, is_temporary_unavailable) VALUES ($1,$2,$3,$4,true)", [newId(), c.user.id, s.mealName, "Marked unavailable by user"]);
    return swapMeal(c, s, true);
  },
  async excludeForever(c, p) {
    const s = await ownSlot(c, p);
    await c.d.run("INSERT INTO meal_exclusions (id, user_id, item_name, reason, is_temporary_unavailable) VALUES ($1,$2,$3,$4,false)", [newId(), c.user.id, s.mealName, "Excluded by user (Don't suggest again)"]);
    return swapMeal(c, s, true);
  },
  async toggleCompleted(c, p) {
    const s = await ownSlot(c, p);
    const done = target(p) ?? !s.isCompleted;
    if (done === s.isCompleted) return;
    await c.d.run("UPDATE meal_slots SET is_completed = $2 WHERE id = $1", [s.id, done]);
    if (done) {
      const date = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      await c.d.run("INSERT INTO meal_history (id, user_id, date, day_name, meal_period, meal_name, protein_name, soup_name, swallow_name, drink_name) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
        [newId(), c.user.id, date, DAY_NAMES[s.dayOfWeek] ?? "Today", s.mealPeriod, s.mealName, s.proteinName, s.soupName, s.swallowName, s.drinkName]);
    }
  },
  async clearHistory(c) { await c.d.run("DELETE FROM meal_history WHERE user_id = $1", [c.user.id]); },

  // Shopping list
  async toggleShoppingItem(c, p) {
    const v = target(p);
    const row = await c.d.one<{ itemName: string; quantity: string; isPurchased: boolean }>(
      "UPDATE shopping_list_items i SET is_purchased = COALESCE($3, NOT is_purchased) FROM weekly_plans w WHERE w.id = i.plan_id AND w.user_id = $2 AND i.id = $1 RETURNING i.item_name, i.quantity, i.is_purchased",
      [str(p, "id"), c.user.id, v]);
    // Bought means it is in the kitchen now, so nobody has to type it twice.
    if (row?.isPurchased && p.pantryId != null) await addToKitchen(c, [{ id: clientId({ id: p.pantryId }), name: row.itemName, category: "", quantity: kitchenQuantity(row.quantity) }]);
  },
  async addShoppingItems(c, p) {
    const items = entries(p, "items");
    if (!items.length) fail("Add at least one item.");
    await addToList(c, await activePlanId(c), items);
  },
  async setShoppingQuantity(c, p) {
    await c.d.run("UPDATE shopping_list_items i SET quantity = $3 FROM weekly_plans w WHERE w.id = i.plan_id AND w.user_id = $2 AND i.id = $1", [str(p, "id"), c.user.id, str(p, "quantity", 60)]);
  },
  /** Everything this week's meals need that is not in the kitchen goes on the list; what the kitchen already has comes off. */
  async fillShoppingFromPlan(c, p) {
    const planId = await activePlanId(c);
    const remove = ids(p, "remove");
    if (remove.length) await c.d.run("DELETE FROM shopping_list_items WHERE plan_id = $1 AND id = ANY($2::text[]) AND NOT is_purchased", [planId, remove]);
    await addToList(c, planId, entries(p, "items", 120), false);
  },
  async addShoppingItem(c, p) {
    const planId = await activePlanId(c);
    const name = str(p, "name", 120);
    const price = p.price == null || p.price === "" ? estimateDefaultNigerianPrice(name) : num(p, "price", 0, 100_000_000);
    await c.d.run("INSERT INTO shopping_list_items (id, plan_id, category, item_name, quantity, is_custom, price) VALUES ($1,$2,$3,$4,$5,true,$6) ON CONFLICT (id) DO NOTHING",
      [clientId(p), planId, optStr(p, "category", 80) || categorizeIngredient(name), name, optStr(p, "quantity", 60) || "1 portion", price]);
  },
  async deleteShoppingItem(c, p) {
    await c.d.run("DELETE FROM shopping_list_items i USING weekly_plans w WHERE w.id = i.plan_id AND w.user_id = $2 AND i.id = $1", [str(p, "id"), c.user.id]);
  },
  async setShoppingPrice(c, p) {
    await c.d.run("UPDATE shopping_list_items i SET price = $3 FROM weekly_plans w WHERE w.id = i.plan_id AND w.user_id = $2 AND i.id = $1", [str(p, "id"), c.user.id, num(p, "price", 0, 100_000_000)]);
  },
  async addMissingToShopping(c, p) {
    const planId = await activePlanId(c);
    const missing = Array.isArray(p.missing) ? (p.missing as unknown[]).filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, 40) : [];
    const dish = optStr(p, "dishName", 120);
    const existing = new Set((await c.d.q<{ itemName: string }>("SELECT item_name FROM shopping_list_items WHERE plan_id = $1", [planId])).map((r) => r.itemName.toLowerCase()));
    await insertMany(c.d, "shopping_list_items", ["id", "plan_id", "category", "item_name", "quantity", "is_custom", "price"],
      missing.filter((m) => !existing.has(m.trim().toLowerCase())).map((m) => [newId(), planId, categorizeIngredient(m), m.trim().slice(0, 120), dish ? `For ${dish}` : "1 portion", true, estimateDefaultNigerianPrice(m)]));
  },

  // Pantry
  async addPantryItem(c, p) {
    await c.d.run("INSERT INTO pantry_items (id, user_id, name, category, quantity) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING", [clientId(p), c.user.id, str(p, "name", 120), str(p, "category", 80), optStr(p, "quantity", 60) || "In Stock"]);
  },
  async togglePantryItem(c, p) {
    await c.d.run("UPDATE pantry_items SET is_available = COALESCE($3, NOT is_available) WHERE id = $1 AND user_id = $2", [str(p, "id"), c.user.id, target(p)]);
  },
  async updatePantryItem(c, p) {
    await c.d.run("UPDATE pantry_items SET name=$3, category=$4, quantity=$5 WHERE id=$1 AND user_id=$2", [str(p, "id"), c.user.id, str(p, "name", 120), str(p, "category", 80), optStr(p, "quantity", 60) || "In Stock"]);
  },
  async addPantryItems(c, p) {
    const items = entries(p, "items");
    if (!items.length) fail("Add at least one item.");
    await addToKitchen(c, items);
  },
  async setPantryQuantity(c, p) {
    await c.d.run("UPDATE pantry_items SET quantity = $3 WHERE id = $1 AND user_id = $2", [str(p, "id"), c.user.id, str(p, "quantity", 60)]);
  },
  /** One tap when something runs out: it is marked finished and goes back on the shopping list. */
  async finishPantryItem(c, p) {
    const row = await c.d.one<{ name: string }>("UPDATE pantry_items SET is_available = false WHERE id = $1 AND user_id = $2 RETURNING name", [str(p, "id"), c.user.id]);
    if (row && p.listId != null) await addToList(c, await activePlanId(c), [{ id: clientId({ id: p.listId }), name: row.name, category: "", quantity: "" }]);
  },
  async deletePantryItem(c, p) {
    await c.d.run("DELETE FROM pantry_items WHERE id = $1 AND user_id = $2", [str(p, "id"), c.user.id]);
  },
  async addPantryStaples(c, p) {
    const names = Array.isArray(p.names) ? (p.names as unknown[]).filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, 60) : [];
    const category = str(p, "category", 80);
    const have = new Set((await c.d.q<{ name: string }>("SELECT name FROM pantry_items WHERE user_id = $1", [c.user.id])).map((r) => r.name.toLowerCase()));
    await insertMany(c.d, "pantry_items", ["id", "user_id", "name", "category", "quantity"],
      names.filter((n) => !have.has(n.trim().toLowerCase())).map((n) => [newId(), c.user.id, n.trim().slice(0, 120), category, "In Stock"]));
  },
  async resetPantry(c) {
    const preferences = await c.d.q<Preference>("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [c.user.id]);
    await c.d.run("DELETE FROM pantry_items WHERE user_id = $1", [c.user.id]);
    await insertMany(c.d, "pantry_items", ["id", "user_id", "name", "category", "quantity"],
      staplesFor(avoidFrom(preferences)).map((i) => [newId(), c.user.id, i.name, i.category, i.quantity ?? "In Stock"]));
  },
  async clearPantry(c) { await c.d.run("DELETE FROM pantry_items WHERE user_id = $1", [c.user.id]); },

  // Marketplace & orders (shopper side)
  async matchVendors(c, p) {
    const { matches } = await loadMatches(c, optStr(p, "state", 60) || undefined);
    return matches;
  },
  async submitOrder(c, p) {
    const vendorId = str(p, "vendorId", 80);
    const fulfillment = oneOf(p, "fulfillmentType", ["PICKUP", "DISPATCH"]);
    const address = optStr(p, "deliveryAddress", 300);
    const phone = str(p, "customerPhone", 30);
    if (fulfillment === "DISPATCH" && !address) fail("Enter a delivery address for dispatch orders.");
    const { h, matches } = await loadMatches(c, "All");
    const match = matches.find((m) => m.vendor.id === vendorId);
    if (!match || !match.matchedItems.length) fail("This vendor has none of your outstanding items in stock right now.");
    const { vendor, matchedItems } = match!;
    if (fulfillment === "DISPATCH" && !vendor.dispatchAvailable) fail("This vendor does not offer dispatch. Choose pickup.");
    if (fulfillment === "PICKUP" && !vendor.pickupAvailable) fail("This vendor does not offer pickup. Choose dispatch.");
    const total = matchedItems.reduce((s, m) => s + m.calculatedPrice, 0);
    const id = newId();
    const cityCode = vendor.city.length >= 3 ? vendor.city.slice(0, 3).toUpperCase() : "NGR";
    const dispatchRef = fulfillment === "DISPATCH" ? `DSP-${cityCode}-${10000 + Math.floor(Math.random() * 90000)}` : "";
    const pickup = `${vendor.address}, ${vendor.city}`;
    await c.d.run(
      `INSERT INTO shopping_requests (id, user_id, household_name, vendor_id, vendor_business_name, total_estimated_amount, fulfillment_type, delivery_address, customer_phone, notes, vendor_phone, pickup_location, dispatch_reference, final_total, is_demo)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$6,$14)`,
      [id, c.user.id, h.name, vendor.id, vendor.businessName, total, fulfillment, address, phone, optStr(p, "notes", 500), vendor.phone, pickup, dispatchRef, vendor.isDemo]);
    await insertMany(c.d, "shopping_request_items", ["id", "request_id", "product_name", "category", "quantity_requested", "unit_price_at_request", "total_price"],
      matchedItems.map((m) => [newId(), id, m.shoppingItem.itemName, m.shoppingItem.category, m.shoppingItem.quantity, m.inventoryItem.price, m.calculatedPrice]));
    await notify(c.d, c.user.id, "Shopping Request Sent", `Your shopping list was submitted to ${vendor.businessName} (Order #ORD-${shortId(id)}). Total: ${naira(total)}.`,
      { relatedOrderId: id, vendorName: vendor.businessName, vendorPhone: vendor.phone, pickupLocation: pickup, orderStatus: "PENDING_VENDOR_ACCEPTANCE" });
    if (vendor.userId && vendor.userId !== c.user.id) {
      await notify(c.d, vendor.userId, "New order received", `${h.name} placed Order #ORD-${shortId(id)} worth ${naira(total)}. Open your vendor dashboard to accept it.`,
        { type: "REQUEST", relatedOrderId: id, orderStatus: "PENDING_VENDOR_ACCEPTANCE" });
    }
    return { orderId: id };
  },
  async payOrder(c, p) {
    const o = await c.d.one<Order & { vendorUserId: string | null }>(
      "SELECT r.*, v.user_id AS vendor_user_id FROM shopping_requests r JOIN vendors v ON v.id = r.vendor_id WHERE r.id = $1 AND r.user_id = $2 FOR UPDATE OF r", [str(p, "id"), c.user.id]);
    if (!o) return fail("Order not found.");
    if (o.paymentStatus !== "UNPAID") fail("This order has already been paid for.");
    if (o.status === "PENDING_VENDOR_ACCEPTANCE") fail("Wait for the vendor to accept the order before paying.");
    if (CLOSED.includes(o.status)) fail("This order is closed.");
    if (!o.vendorUserId) fail("This is a demo vendor with no account to receive money, so it cannot be paid from your wallet.");
    if (o.vendorUserId === c.user.id) fail("You cannot pay your own vendor business from your wallet.");
    const kobo = toKobo(o.finalTotal || o.totalEstimatedAmount);
    if (kobo <= 0) fail("This order has no amount to pay.");
    try {
      await moveMoney(c.d, c.user.id, -kobo, "ORDER_PAYMENT", `Payment for order #ORD-${shortId(o.id)} to ${o.vendorBusinessName}`, { reference: `ORDER-${o.id}-pay`, orderId: o.id });
    } catch (e) {
      if (e instanceof InsufficientFunds) return fail(`Your wallet balance is too low. You need ${nairaText(kobo)}. Top up and try again.`);
      throw e;
    }
    await c.d.run("UPDATE shopping_requests SET payment_status = 'PAID', paid_kobo = $2, updated_at = now() WHERE id = $1", [o.id, kobo]);
    await notify(c.d, o.vendorUserId!, "Order paid", `${o.householdName} paid ${nairaText(kobo)} for Order #ORD-${shortId(o.id)}. The money is held and released to your wallet when you complete the order.`, { type: "REQUEST", relatedOrderId: o.id });
  },
  async requestWithdrawal(c, p) {
    const vendor = await c.d.one("SELECT 1 AS ok FROM vendors WHERE user_id = $1 AND NOT is_demo", [c.user.id]);
    if (!vendor) fail("Only vendors can withdraw to a bank account.");
    // Lock the account row so two requests at once cannot both pass the balance check.
    await c.d.one("SELECT id FROM users WHERE id = $1 FOR UPDATE", [c.user.id]);
    const bank = await c.d.one<{ bankCode: string; bankName: string; accountNumber: string; accountName: string }>("SELECT bank_code, bank_name, account_number, account_name FROM bank_accounts WHERE user_id = $1", [c.user.id]);
    if (!bank) return fail("Add your bank account first.");
    if (!payoutProvider()) fail("Bank withdrawals are not switched on yet. Please try again later.");
    const kobo = toKobo(num(p, "amount", 1, 100_000_000));
    if (kobo < WITHDRAW_MIN_KOBO || kobo > WITHDRAW_MAX_KOBO) fail(`Withdraw between ${nairaText(WITHDRAW_MIN_KOBO)} and ${nairaText(WITHDRAW_MAX_KOBO)} at a time.`);
    const available = await withdrawableKobo(c.d, c.user.id);
    if (kobo > available) fail(`You can withdraw up to ${nairaText(available)}. Only money earned from completed sales can be sent to a bank.`);
    const fee = transferFee(kobo, await rewardSettings(c.d));
    if (fee >= kobo) fail("The amount is too small to cover the transfer fee.");
    const id = newId();
    await c.d.run(
      "INSERT INTO withdrawals (id, user_id, amount_kobo, fee_kobo, reference, bank_code, bank_name, account_number, account_name) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
      [id, c.user.id, kobo, fee, `NSMPWD${id.replace(/-/g, "").slice(0, 20)}`, bank.bankCode, bank.bankName, bank.accountNumber, bank.accountName]);
    await moveMoney(c.d, c.user.id, -kobo, "WITHDRAWAL", `Withdrawal to ${bank.bankName} ${bank.accountNumber.slice(-4)}`, { reference: `WD-${id}-hold` });
    const admins = await c.d.q<{ id: string }>("SELECT id FROM users WHERE role = 'admin'");
    for (const a of admins) await notify(c.d, a.id, "Withdrawal waiting for approval", `${nairaText(kobo - fee)} to ${bank.accountName} (${bank.bankName}), after a ${nairaText(fee)} transfer fee. Approve it in Admin → Withdrawals.`, { type: "SYSTEM" });
  },
  async cancelWithdrawal(c, p) {
    const w = await c.d.one<{ id: string }>("SELECT id FROM withdrawals WHERE id = $1 AND user_id = $2 AND status = 'PENDING_APPROVAL'", [str(p, "id"), c.user.id]);
    if (!w) return fail("This withdrawal can no longer be cancelled.");
    await finishWithdrawal(c.d, w.id, "REJECTED", "cancelled by you");
  },
  async rejectWithdrawal(c, p) {
    requireAdmin(c);
    const ok = await finishWithdrawal(c.d, str(p, "id"), "REJECTED", optStr(p, "reason", 200) || "declined by the administrator");
    if (!ok) fail("This withdrawal has already been decided.");
  },
  async saveRewardSettings(c, p) {
    requireAdmin(c);
    const vals: Record<string, number> = {
      referrerRewardKobo: toKobo(num(p, "referrerReward", 0, 100_000)),
      friendRewardKobo: toKobo(num(p, "friendReward", 0, 100_000)),
      minTopupKobo: toKobo(num(p, "minTopup", 100, 500_000)),
    };
    if (p.commissionPercent !== undefined) {
      vals.commissionBps = Math.round(num(p, "commissionPercent", 0, 50) * 100);
      vals.feeSmallKobo = toKobo(num(p, "feeSmall", 0, 1_000));
      vals.feeMidKobo = toKobo(num(p, "feeMid", 0, 1_000));
      vals.feeLargeKobo = toKobo(num(p, "feeLarge", 0, 1_000));
    }
    for (const [k, v] of Object.entries(vals)) {
      await c.d.run("INSERT INTO app_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [k, String(v)]);
    }
  },
  async cancelOrder(c, p) {
    const n = await c.d.run("UPDATE shopping_requests SET status='CANCELLED', updated_at=now() WHERE id=$1 AND user_id=$2 AND status='PENDING_VENDOR_ACCEPTANCE'", [str(p, "id"), c.user.id]);
    if (!n) fail("This order can no longer be cancelled because the vendor has already responded.");
  },
  async deleteOrder(c, p) {
    const n = await c.d.run("DELETE FROM shopping_requests WHERE id=$1 AND user_id=$2 AND status = ANY($3) AND payment_status <> 'PAID'", [str(p, "id"), c.user.id, CLOSED]);
    if (!n) fail("Only finished orders can be removed.");
  },
  async revalidateOrder(c, p) {
    const order = await c.d.one<Order>("SELECT * FROM shopping_requests WHERE id=$1 AND user_id=$2", [str(p, "id"), c.user.id]);
    if (!order) return fail("Order not found.");
    const [items, live] = await Promise.all([
      c.d.q<OrderItem>("SELECT * FROM shopping_request_items WHERE request_id = $1", [order.id]),
      c.d.q<InventoryItem>("SELECT * FROM vendor_inventory WHERE vendor_id = $1", [order.vendorId]),
    ]);
    const changes: string[] = [];
    for (const item of items) {
      const cur = live.find((l) => { const a = l.productName.toLowerCase(), b = item.productName.toLowerCase(); return a === b || b.includes(a) || a.includes(b); });
      if (!cur || !cur.available || cur.stockQuantity <= 0) changes.push(`${item.productName} is now OUT OF STOCK`);
      else if (cur.price !== item.unitPriceAtRequest) changes.push(`${item.productName} price changed from ${naira(item.unitPriceAtRequest)} to ${naira(cur.price)}`);
    }
    return { changes };
  },

  // Notifications
  async markNotificationRead(c, p) { await c.d.run("UPDATE notifications SET is_read = true WHERE id=$1 AND user_id=$2", [str(p, "id"), c.user.id]); },
  async markAllNotificationsRead(c) { await c.d.run("UPDATE notifications SET is_read = true WHERE user_id = $1", [c.user.id]); },
  async clearNotifications(c) { await c.d.run("DELETE FROM notifications WHERE user_id = $1 AND is_read", [c.user.id]); },

  // Vendor side
  async registerVendor(c, p) {
    const existing = await c.d.one("SELECT id FROM vendors WHERE user_id = $1", [c.user.id]);
    if (existing) fail("You already have a vendor business on this account.");
    await c.d.run(
      `INSERT INTO vendors (id, user_id, business_name, contact_name, phone, email, address, market_hub, city, state, pickup_available, dispatch_available, description, specialties, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'ACTIVE')`,
      [`VENDOR-${newId().slice(0, 8).toUpperCase()}`, c.user.id, str(p, "businessName", 120), str(p, "contactName", 80), str(p, "phone", 30), c.user.email,
        str(p, "address", 200), optStr(p, "marketHub", 120), str(p, "city", 60), str(p, "state", 60), bool(p, "pickupAvailable", true), bool(p, "dispatchAvailable", true),
        optStr(p, "description", 500), optStr(p, "specialties", 200)]);
  },
  async updateVendor(c, p) {
    const v = await myEditableVendor(c);
    await c.d.run(
      "UPDATE vendors SET business_name=$2, contact_name=$3, phone=$4, address=$5, market_hub=$6, city=$7, state=$8, pickup_available=$9, dispatch_available=$10, description=$11, specialties=$12, updated_at=now() WHERE id=$1",
      [v.id, str(p, "businessName", 120), str(p, "contactName", 80), str(p, "phone", 30), str(p, "address", 200), optStr(p, "marketHub", 120), str(p, "city", 60), str(p, "state", 60),
        bool(p, "pickupAvailable", true), bool(p, "dispatchAvailable", true), optStr(p, "description", 500), optStr(p, "specialties", 200)]);
  },
  async saveInventoryItem(c, p) {
    const v = await myEditableVendor(c);
    const vals = [str(p, "productName", 120), str(p, "category", 80), optStr(p, "unit", 30) || "kg", num(p, "price", 1, 100_000_000), int(p, "stockQuantity", 0, 1_000_000),
      p.minimumOrderQuantity == null ? 1 : int(p, "minimumOrderQuantity", 1, 100_000), bool(p, "available", true), optStr(p, "description", 300)];
    if (typeof p.id === "string" && p.id) {
      await c.d.run("UPDATE vendor_inventory SET product_name=$3, category=$4, unit=$5, price=$6, stock_quantity=$7, minimum_order_quantity=$8, available=$9, description=$10, updated_at=now() WHERE id=$1 AND vendor_id=$2", [p.id, v.id, ...vals]);
    } else {
      await c.d.run("INSERT INTO vendor_inventory (id, vendor_id, product_name, category, unit, price, stock_quantity, minimum_order_quantity, available, description, is_demo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)", [newId(), v.id, ...vals, v.isDemo]);
    }
  },
  async deleteInventoryItem(c, p) {
    const v = await myEditableVendor(c);
    await c.d.run("DELETE FROM vendor_inventory WHERE id=$1 AND vendor_id=$2", [str(p, "id"), v.id]);
  },
  async saveRider(c, p) {
    const v = await myVendor(c);
    const tester = isDemoTester(c.user, v);
    const name = str(p, "name", 80), phone = str(p, "phone", 30);
    if (!/^\+?[\d][\d\s-]{6,}$/.test(phone)) fail("Enter the rider's phone number, e.g. 0803 123 4567.");
    const vehicle = (RIDER_VEHICLES as readonly string[]).includes(String(p.vehicle)) ? String(p.vehicle) : "Motorcycle";
    const vals = [name, phone, vehicle, optStr(p, "plateNumber", 20).toUpperCase(), bool(p, "available", true)];
    if (typeof p.id === "string" && p.id) {
      const r = await c.d.one<{ addedBy: string | null }>("SELECT added_by FROM vendor_riders WHERE id=$1 AND vendor_id=$2", [p.id, v.id]);
      if (!r || (tester && r.addedBy !== c.user.id)) fail(r ? "The demo riders are shared, so you cannot change them. Add your own rider to test." : "Rider not found.");
      await c.d.run("UPDATE vendor_riders SET name=$2, phone=$3, vehicle=$4, plate_number=$5, available=$6, updated_at=now() WHERE id=$1", [p.id, ...vals]);
    } else {
      const n = await c.d.one<{ n: number }>("SELECT count(*)::int AS n FROM vendor_riders WHERE vendor_id=$1 AND ($2::text IS NULL OR added_by=$2)", [v.id, tester ? c.user.id : null]);
      if ((n?.n ?? 0) >= 50) fail("You can keep up to 50 riders. Remove one you no longer use first.");
      await c.d.run("INSERT INTO vendor_riders (id, vendor_id, added_by, name, phone, vehicle, plate_number, available, is_demo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,false)", [newId(), v.id, c.user.id, ...vals]);
    }
  },
  async deleteRider(c, p) {
    const v = await myVendor(c);
    const r = await c.d.one<{ addedBy: string | null }>("SELECT added_by FROM vendor_riders WHERE id=$1 AND vendor_id=$2", [str(p, "id"), v.id]);
    if (!r) return fail("Rider not found.");
    if (isDemoTester(c.user, v) && r.addedBy !== c.user.id) fail("The demo riders are shared, so you cannot remove them.");
    await c.d.run("DELETE FROM vendor_riders WHERE id=$1", [str(p, "id")]);
  },
  async uploadInventoryCsv(c, p) {
    const v = await myEditableVendor(c);
    const csv = typeof p.csv === "string" ? p.csv : "";
    if (csv.length > 200_000) fail("That file is too large. Upload at most 200 KB of CSV.");
    let lines = csv.trim().split(/\r?\n/).filter((l) => l.trim());
    if (!lines.length) return { totalRows: 0, validRows: 0, invalidRows: 0, errors: ["CSV content is empty"], warnings: [] };
    const first = lines[0].toLowerCase();
    if (first.includes("product") || first.includes("name") || first.includes("price")) lines = lines.slice(1);
    const errors: string[] = [], warnings: string[] = [], rows: unknown[][] = [];
    lines.slice(0, 1000).forEach((raw, i) => {
      const row = i + 1;
      const cols = raw.split(",").map((x) => x.trim().replace(/^"|"$/g, ""));
      const name = cols[0] ?? "";
      if (!name) { warnings.push(`Row ${row} skipped: Empty row`); return; }
      const rawPrice = (cols[3] ?? "").replace(/₦/g, "").trim();
      const price = Number(rawPrice);
      if (!rawPrice || !Number.isFinite(price) || price <= 0) { errors.push(`Row ${row} error: Invalid price '${rawPrice}' for ${name} (must be > 0)`); return; }
      const stock = Number.parseInt(cols[4] ?? "", 10);
      const moq = Number.parseInt(cols[5] ?? "", 10);
      const availRaw = (cols[6] ?? "").toLowerCase();
      rows.push([newId(), v.id, name.slice(0, 120), (cols[1] || "Grains & Tubers").slice(0, 80), (cols[2] || "kg").slice(0, 30), price,
        Number.isFinite(stock) && stock >= 0 ? stock : 50, Number.isFinite(moq) && moq > 0 ? moq : 1, !["false", "0", "no"].includes(availRaw), (cols[7] ?? "").slice(0, 300), v.isDemo]);
    });
    await insertMany(c.d, "vendor_inventory", ["id", "vendor_id", "product_name", "category", "unit", "price", "stock_quantity", "minimum_order_quantity", "available", "description", "is_demo"], rows);
    return { totalRows: lines.length, validRows: rows.length, invalidRows: errors.length, errors, warnings };
  },
  async updateOrderStatus(c, p) {
    const v = await myVendor(c);
    const status = oneOf(p, "status", ORDER_STATUSES);
    if (status === "PENDING_VENDOR_ACCEPTANCE" || status === "CANCELLED") fail("Vendors cannot set that status.");
    const req = await c.d.one<Order>("SELECT * FROM shopping_requests WHERE id=$1 AND vendor_id=$2 AND ($3::text IS NULL OR user_id = $3)", [str(p, "id"), v.id, orderOwner(c, v)]);
    if (!req) return fail("Order not found.");
    if (CLOSED.includes(req.status)) fail("This order is already closed.");
    const reason = optStr(p, "reason", 300) || null;
    const sid = shortId(req.id);
    const accepted = ["ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED", "DELIVERED"].includes(status);
    const ready = ["READY_FOR_PICKUP", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED", "DELIVERED"].includes(status);
    const completed = ["COMPLETED", "DELIVERED"].includes(status);
    let dName = optStr(p, "dispatchName", 120), dPhone = optStr(p, "dispatchPhone", 30), dRef = optStr(p, "dispatchReference", 60);
    // A rider picked from the vendor's own list: check it belongs to this vendor (and, for demo testers, that they can see it).
    let riderId: string | null = null;
    const pickedRider = optStr(p, "riderId", 60);
    if (pickedRider) {
      const r = await c.d.one<{ id: string; name: string; phone: string }>(
        "SELECT id, name, phone FROM vendor_riders WHERE id=$1 AND vendor_id=$2 AND ($3::text IS NULL OR added_by IS NULL OR added_by=$3)", [pickedRider, v.id, orderOwner(c, v)]);
      if (!r) fail("That rider is no longer on your list. Pick another rider.");
      riderId = r!.id; dName = dName || r!.name; dPhone = dPhone || r!.phone;
    }
    const dispatching = status === "OUT_FOR_DELIVERY" || status === "READY_FOR_DISPATCH";
    if (dispatching || dName || dPhone || dRef) {
      dName = dName || req.dispatchName || `${req.vendorBusinessName} Dispatch Rider`;
      dPhone = dPhone || req.dispatchPhone || req.vendorPhone || "";
      dRef = dRef || req.dispatchReference || `DSP-${sid}`;
    }
    await c.d.run(
      `UPDATE shopping_requests SET status=$2, rejection_reason=$3, updated_at=now(),
         accepted_at = CASE WHEN $4 THEN COALESCE(accepted_at, now()) ELSE accepted_at END,
         ready_at = CASE WHEN $5 THEN COALESCE(ready_at, now()) ELSE ready_at END,
         completed_at = CASE WHEN $6 THEN COALESCE(completed_at, now()) ELSE completed_at END,
         dispatch_name = CASE WHEN $7 <> '' THEN $7 ELSE dispatch_name END,
         dispatch_phone = CASE WHEN $8 <> '' THEN $8 ELSE dispatch_phone END,
         dispatch_reference = CASE WHEN $9 <> '' THEN $9 ELSE dispatch_reference END,
         rider_id = CASE WHEN $7 <> '' THEN $10 ELSE rider_id END
       WHERE id=$1`,
      [req.id, status, status === "REJECTED" ? reason ?? "Items unavailable" : null, accepted, ready, completed, dName, dPhone, dRef, riderId]);
    const base = { relatedOrderId: req.id, vendorName: req.vendorBusinessName, vendorPhone: req.vendorPhone, pickupLocation: req.pickupLocation };
    const biz = req.vendorBusinessName;
    const note: Record<string, [string, string, NoteExtra]> = {
      ACCEPTED: ["Order Accepted!", `${biz} accepted your order #ORD-${sid}. Preparation has started.`, { ...base, orderStatus: "ACCEPTED" }],
      PREPARING: ["Order Being Prepared", `${biz} is currently packing your items for Order #ORD-${sid}.`, { ...base, orderStatus: "PREPARING" }],
      READY_FOR_PICKUP: ["Ready for Pickup!", `Your order #ORD-${sid} is ready for collection at ${req.pickupLocation}. Call ${req.vendorPhone} upon arrival.`, { ...base, orderStatus: "READY_FOR_PICKUP" }],
      READY_FOR_DISPATCH: ["Order Ready for Dispatch", `Order #ORD-${sid} is packed and waiting for the rider. Dispatcher: ${dName} (${dPhone}). Reference: ${dRef}.`, { ...base, dispatchName: dName, dispatchPhone: dPhone, dispatchReference: dRef, orderStatus: "READY_FOR_DISPATCH" }],
      OUT_FOR_DELIVERY: ["Order Out for Delivery!", `Order #ORD-${sid} is on the way! Dispatcher: ${dName} (${dPhone}). Reference: ${dRef}.`, { ...base, dispatchName: dName, dispatchPhone: dPhone, dispatchReference: dRef, orderStatus: "OUT_FOR_DELIVERY" }],
      DELIVERED: ["Order Completed", `Order #ORD-${sid} has been completed. Thank you for shopping with ${biz}!`, { ...base, orderStatus: "COMPLETED" }],
      COMPLETED: ["Order Completed", `Order #ORD-${sid} has been completed. Thank you for shopping with ${biz}!`, { ...base, orderStatus: "COMPLETED" }],
      REJECTED: ["Order Declined", `${biz} was unable to accept Order #ORD-${sid}: ${reason ?? "Items unavailable"}.`, { ...base, orderStatus: "REJECTED" }],
    };
    const n = note[status];
    if (n) await notify(c.d, req.userId, n[0], n[1], n[2]);
    await settleOrderMoney(c.d, req.id, status);
  },
  // Mirrors the Android vendor dashboard's "Create Sample Order to Test Dispatch".
  async createSampleOrder(c) {
    const v = await myVendor(c);
    const h = await c.d.one<Household>("SELECT * FROM households WHERE user_id = $1", [c.user.id]);
    const id = newId();
    const total = 18500;
    const cityCode = v.city.length >= 3 ? v.city.slice(0, 3).toUpperCase() : "NGR";
    const pickup = v.address + ", " + v.city;
    const ref = "DSP-" + cityCode + "-" + (10000 + Math.floor(Math.random() * 90000));
    await c.d.run(
      "INSERT INTO shopping_requests (id, user_id, household_name, vendor_id, vendor_business_name, total_estimated_amount, fulfillment_type, delivery_address, customer_phone, notes, status, vendor_phone, pickup_location, dispatch_reference, final_total, is_demo, accepted_at) " +
        "VALUES ($1,$2,$3,$4,$5,$6,'DISPATCH',$7,$8,$9,'PREPARING',$10,$11,$12,$6,$13, now())",
      [id, c.user.id, h?.name || "Adebayo Household (Lekki)", v.id, v.businessName, total, "14 Admiralty Way, Lekki Phase 1, Lagos", h?.phone || "0803 123 4567",
        "Sample order: 5kg Brown Beans, 2kg Titus Fish, 1L Palm Oil (ready for dispatch)", v.phone, pickup, ref, v.isDemo]);
    await insertMany(c.d, "shopping_request_items", ["id", "request_id", "product_name", "category", "quantity_requested", "unit_price_at_request", "total_price"], [
      [newId(), id, "Brown Beans", "Grains & Tubers", "5 kg", 1500, 7500],
      [newId(), id, "Titus Fish", "Proteins", "2 kg", 4000, 8000],
      [newId(), id, "Palm Oil", "Oils & Condiments", "1 litre", 3000, 3000],
    ]);
    const base = { relatedOrderId: id, vendorName: v.businessName, vendorPhone: v.phone, pickupLocation: pickup };
    const no = "#ORD-" + shortId(id);
    await notify(c.d, c.user.id, "Shopping Request Sent", "Your shopping list was submitted to " + v.businessName + " (Order " + no + "). Total: " + naira(total) + ".", { ...base, orderStatus: "PENDING_VENDOR_ACCEPTANCE" });
    await notify(c.d, c.user.id, "Order Being Prepared", v.businessName + " is currently packing your items for Order " + no + ".", { ...base, orderStatus: "PREPARING" });
    return { orderId: id };
  },
  async hideOrder(c, p) {
    const v = await myVendor(c);
    await c.d.run("UPDATE shopping_requests SET hidden_by_vendor = true WHERE id=$1 AND vendor_id=$2 AND status = ANY($3) AND ($4::text IS NULL OR user_id = $4)", [str(p, "id"), v.id, CLOSED, orderOwner(c, v)]);
  },
  async clearCompletedOrders(c) {
    const v = await myVendor(c);
    await c.d.run("UPDATE shopping_requests SET hidden_by_vendor = true WHERE vendor_id=$1 AND status = ANY($2) AND ($3::text IS NULL OR user_id = $3)", [v.id, CLOSED, orderOwner(c, v)]);
  },

  // Admin
  async saveCatalogItem(c, p) {
    requireAdmin(c);
    const kind = oneOf(p, "kind", Object.keys(CATALOG) as (keyof typeof CATALOG)[]);
    const def = CATALOG[kind];
    const item = (p.item ?? {}) as P;
    const vals = def.cols.map((col) => {
      const key = camel(col);
      if ((def.nullable as readonly string[]).includes(col)) return optStr(item, key, 200) || null;
      return col === "name" ? str(item, key, 160) : optStr(item, key, 2000);
    });
    try {
      if (typeof item.id === "string" && item.id) {
        await c.d.run(`UPDATE ${def.table} SET ${def.cols.map((col, i) => `${col}=$${i + 2}`).join(", ")} WHERE id=$1`, [item.id, ...vals]);
      } else {
        await c.d.run(`INSERT INTO ${def.table} (id, ${def.cols.join(", ")}) VALUES ($1, ${def.cols.map((_, i) => `$${i + 2}`).join(", ")})`, [newId(), ...vals]);
      }
    } catch (e) {
      if ((e as { code?: string }).code === "23505") fail("An item with that name already exists.");
      throw e;
    }
  },
  async toggleCatalogActive(c, p) {
    requireAdmin(c);
    const kind = oneOf(p, "kind", Object.keys(CATALOG) as (keyof typeof CATALOG)[]);
    await c.d.run(`UPDATE ${CATALOG[kind].table} SET is_active = NOT is_active WHERE id = $1`, [str(p, "id")]);
  },
  async setVendorStatus(c, p) {
    requireAdmin(c);
    await c.d.run("UPDATE vendors SET status=$2, is_verified=$3, updated_at=now() WHERE id=$1", [str(p, "vendorId", 80), oneOf(p, "status", ["PENDING", "ACTIVE", "SUSPENDED", "REJECTED"]), p.status === "ACTIVE"]);
  },
  async setUserRole(c, p) {
    requireAdmin(c);
    const userId = str(p, "userId", 80);
    const role = oneOf(p, "role", ["user", "admin"]);
    if (userId === c.user.id && role !== "admin") fail("You cannot remove your own administrator access.");
    await c.d.run("UPDATE users SET role=$2 WHERE id=$1", [userId, role]);
  },
  // Cooking alerts
  async saveCookAlerts(c, p) {
    const times = (p.times && typeof p.times === "object" ? p.times : {}) as Record<string, unknown>;
    const t = (k: string) => (times[k] == null || times[k] === "" ? null : isTime(times[k]) ? (times[k] as string) : fail("Times must look like 18:30."));
    const tz = optStr(p, "timeZone", 60) || "Africa/Lagos";
    try { localNow(tz); } catch { fail("Unknown time zone."); }
    await c.d.run(
      `INSERT INTO cook_alert_settings (user_id, enabled, breakfast_time, lunch_time, dinner_time, time_zone, updated_at) VALUES ($1,$2,$3,$4,$5,$6,now())
       ON CONFLICT (user_id) DO UPDATE SET enabled=EXCLUDED.enabled, breakfast_time=EXCLUDED.breakfast_time, lunch_time=EXCLUDED.lunch_time,
         dinner_time=EXCLUDED.dinner_time, time_zone=EXCLUDED.time_zone, updated_at=now()`,
      [c.user.id, bool(p, "enabled"), t("BREAKFAST"), t("LUNCH"), t("DINNER"), tz]);
  },
  async savePushSubscription(c, p) {
    const endpoint = str(p, "endpoint", 1000);
    if (!/^https:\/\//.test(endpoint)) fail("Invalid notification address.");
    const keys = (p.keys && typeof p.keys === "object" ? p.keys : {}) as P;
    await c.d.run(
      `INSERT INTO push_subscriptions (endpoint, user_id, p256dh, auth) VALUES ($1,$2,$3,$4)
       ON CONFLICT (endpoint) DO UPDATE SET user_id=EXCLUDED.user_id, p256dh=EXCLUDED.p256dh, auth=EXCLUDED.auth`,
      [endpoint, c.user.id, str(keys, "p256dh", 200), str(keys, "auth", 100)]);
  },
  async removePushSubscription(c, p) {
    await c.d.run("DELETE FROM push_subscriptions WHERE endpoint = $1 AND user_id = $2", [str(p, "endpoint", 1000), c.user.id]);
  },
  /** Sends the next meal's alert now, so the household can see what it will look like. */
  async sendTestCookAlert(c, p) {
    const tz = optStr(p, "timeZone", 60) || "Africa/Lagos";
    let local; try { local = localNow(tz); } catch { local = localNow("Africa/Lagos"); }
    const period = ALERT_PERIODS.find((x) => (x === "BREAKFAST" ? local.minutes < 11 * 60 : x === "LUNCH" ? local.minutes < 16 * 60 : true))!;
    const slot = await todaysSlot(c.d, c.user.id, local.weekday, period);
    const msg = alertMessage(period, slot ? { ...slot, isCompleted: false } : undefined) ?? { title: `Time to cook ${PERIOD_WORD[period]}`, body: "" };
    const delivered = await pushToUser(c.d, c.user.id, { ...msg, tag: `${alertTag(local.day, period)}-test`, url: "/home" });
    return { delivered, ...msg };
  },
  async setMarketEnabled(c, p) {
    requireAdmin(c);
    await c.d.run("INSERT INTO app_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [MARKET_SETTING, bool(p, "enabled") ? "1" : "0"]);
  },
  async resetDemoData(c) {
    requireAdmin(c);
    await c.d.run("DELETE FROM vendors WHERE is_demo");
    await seedDemoVendors(c.d);
  },
};

/** Actions that change the shared catalog, so the client must refetch it. */
export const CATALOG_ACTIONS = new Set(["saveCatalogItem", "toggleCatalogActive"]);

export async function runAction(user: SessionUser, type: string, payload: P, actingVendorId: string | null): Promise<unknown> {
  const handler = Object.prototype.hasOwnProperty.call(handlers, type) ? handlers[type] : null;
  if (!handler) throw new ActionError("Unknown action.");
  return tx(async (d) => {
    if (MARKET_ACTIONS.has(type) && !(await marketEnabled(d))) fail(MARKET_OFF_MESSAGE);
    return handler({ d, user, actingVendorId }, payload);
  });
}
