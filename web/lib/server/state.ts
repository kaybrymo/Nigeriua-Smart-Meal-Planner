import "server-only";
import type { Db } from "../db";
import { cookAlertSettings, pushPublicKey } from "./cook-alerts";
import { MARKET_SETTING } from "./features";
import type { AppState, Catalog, FoundDish, Household, InventoryItem, Order, OrderItem, SessionUser, Vendor, WeeklyPlan, Rider } from "../types";

// The dish catalog rarely changes and is the same for everyone, so each server keeps a copy for a minute
// instead of re-reading six tables on every page load. Catalog edits call forgetCatalog().
// Pages and API routes are built apart, each with its own copy of this file, so the kept catalog lives on globalThis.
const CATALOG_TTL_MS = 60_000;
const kept = globalThis as { __catalog?: { at: number; value: Promise<Catalog> } };

export function forgetCatalog(): void {
  kept.__catalog = undefined;
}

/** `fresh` skips the kept copy. Administrators use it: their last change may have been handled by another server. */
export function loadCatalog(d: Db, fresh = false): Promise<Catalog> {
  if (!fresh && kept.__catalog && Date.now() - kept.__catalog.at < CATALOG_TTL_MS) return kept.__catalog.value;
  const value = readCatalog(d);
  kept.__catalog = { at: Date.now(), value };
  value.catch(() => { if (kept.__catalog?.value === value) forgetCatalog(); });
  return value;
}

/** The catalogue straight from the database, for work inside a transaction. */
export async function readCatalog(d: Db): Promise<Catalog> {
  const [meals, soups, swallows, proteins, pepperSoups, drinks] = await Promise.all([
    d.q("SELECT * FROM meals ORDER BY category, name"),
    d.q("SELECT * FROM soups ORDER BY name"),
    d.q("SELECT * FROM swallows ORDER BY name"),
    d.q("SELECT * FROM proteins ORDER BY name"),
    d.q("SELECT * FROM pepper_soups ORDER BY name"),
    d.q("SELECT * FROM drinks ORDER BY name"),
  ]);
  return { meals, soups, swallows, proteins, pepperSoups, drinks } as unknown as Catalog;
}

/**
 * Which vendor dashboard this user may see: their own, one an administrator chose to manage,
 * or a demo vendor that any signed-in user may try out (as in the Android app's "demo vendor" login).
 */
export async function resolveVendor(d: Db, user: SessionUser, actingVendorId?: string | null): Promise<Vendor | null> {
  if (actingVendorId) {
    const v = await d.one<Vendor>("SELECT * FROM vendors WHERE id = $1", [actingVendorId]);
    if (v && (user.role === "admin" || v.isDemo)) return v;
  }
  return d.one<Vendor>("SELECT * FROM vendors WHERE user_id = $1 ORDER BY created_at LIMIT 1", [user.id]);
}

/** Someone trying a demo vendor only sees and handles their own orders, so other customers' details stay private. */
export const isDemoTester = (user: SessionUser, v: Vendor) => v.isDemo && v.userId !== user.id && user.role !== "admin";

// The active plan, written as a subquery so its slots and shopping list load alongside it instead of after it.
const ACTIVE_PLAN = "(SELECT id FROM weekly_plans WHERE user_id = $1 AND is_active ORDER BY created_at DESC LIMIT 1)";
const attach = (orders: Omit<Order, "items">[], items: OrderItem[]): Order[] =>
  orders.map((o) => ({ ...o, items: items.filter((i) => i.requestId === o.id) }));

/**
 * Everything the app shows for one person. Each round trip to the database costs time, so the
 * queries are grouped: one round for everything every user needs, and a second only for vendors
 * and administrators.
 */
export async function loadState(d: Db, user: SessionUser, actingVendorId?: string | null): Promise<AppState> {
  const [household, preferences, exclusions, plan, pantry, history, notifications, orderRows, orderItems, vendor,
    me, slots, shopping, alertSettings] = await Promise.all([
    d.one<Household>("SELECT * FROM households WHERE user_id = $1", [user.id]),
    d.q("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [user.id]),
    d.q("SELECT id, item_name, reason, is_temporary_unavailable, created_at FROM meal_exclusions WHERE user_id = $1 ORDER BY created_at DESC", [user.id]),
    d.one<WeeklyPlan>("SELECT id, title, start_date, is_active, created_at FROM weekly_plans WHERE user_id = $1 AND is_active ORDER BY created_at DESC LIMIT 1", [user.id]),
    d.q("SELECT id, name, category, quantity, is_available, created_at, test_stock FROM pantry_items WHERE user_id = $1 ORDER BY category, name", [user.id]),
    d.q("SELECT * FROM meal_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 150", [user.id]),
    d.q("SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 80", [user.id]),
    d.q<Omit<Order, "items">>(`SELECT * FROM shopping_requests WHERE user_id = $1 ORDER BY created_at DESC, id LIMIT 60`, [user.id]),
    d.q<OrderItem>("SELECT * FROM shopping_request_items WHERE request_id IN (SELECT id FROM shopping_requests WHERE user_id = $1 ORDER BY created_at DESC, id LIMIT 60)", [user.id]),
    resolveVendor(d, user, actingVendorId),
    d.one<{ hasKey: boolean; market: string | null; devices: number }>(
      `SELECT gemini_key_enc IS NOT NULL AS has_key,
              (SELECT value FROM app_settings WHERE key = $2) AS market,
              (SELECT count(*)::int FROM push_subscriptions WHERE user_id = $1) AS devices
       FROM users WHERE id = $1`, [user.id, MARKET_SETTING]),
    d.q(`SELECT * FROM meal_slots WHERE plan_id = ${ACTIVE_PLAN} ORDER BY day_of_week`, [user.id]),
    d.q(`SELECT * FROM shopping_list_items WHERE plan_id = ${ACTIVE_PLAN} ORDER BY category, item_name`, [user.id]),
    cookAlertSettings(d, user.id),
  ]);
  const ai = { ownKey: !!me?.hasKey, sharedKey: !!process.env.GEMINI_API_KEY };
  const tester = vendor ? isDemoTester(user, vendor) : false;
  const vendorOrderFilter = tester ? "vendor_id = $1 AND user_id = $2 AND NOT hidden_by_vendor" : "vendor_id = $1 AND NOT hidden_by_vendor";
  const none = Promise.resolve(null);

  const [inventory, vendorOrderRows, vendorOrderItems, riders, admin] = await Promise.all([
    vendor ? d.q<InventoryItem>("SELECT * FROM vendor_inventory WHERE vendor_id = $1 ORDER BY category, product_name", [vendor.id]) : [],
    vendor ? d.q<Omit<Order, "items">>(`SELECT * FROM shopping_requests WHERE ${vendorOrderFilter} ORDER BY created_at DESC, id LIMIT 100`, [vendor.id, user.id]) : [],
    vendor ? d.q<OrderItem>(`SELECT * FROM shopping_request_items WHERE request_id IN (SELECT id FROM shopping_requests WHERE ${vendorOrderFilter} ORDER BY created_at DESC, id LIMIT 100)`, [vendor.id, user.id]) : [],
    // A demo tester sees the shared demo riders plus the riders they added; delivery counts cover only their own orders.
    vendor
      ? d.q<Rider>(
        `SELECT r.id, r.vendor_id, r.name, r.phone, r.vehicle, r.plate_number, r.available, r.is_demo,
                (NOT $3 OR r.added_by = $2) AS editable,
                (SELECT count(*)::int FROM shopping_requests o WHERE o.rider_id = r.id AND o.status IN ('DELIVERED','COMPLETED') AND (NOT $3 OR o.user_id = $2)) AS deliveries,
                (SELECT count(*)::int FROM shopping_requests o WHERE o.rider_id = r.id AND o.status IN ('READY_FOR_DISPATCH','OUT_FOR_DELIVERY') AND (NOT $3 OR o.user_id = $2)) AS on_delivery
         FROM vendor_riders r WHERE r.vendor_id = $1 AND (NOT $3 OR r.added_by IS NULL OR r.added_by = $2)
         ORDER BY r.available DESC, r.name`, [vendor.id, user.id, tester])
      : [],
    user.role === "admin" ? loadAdmin(d) : none,
  ]);

  const features = { market: me?.market === "1" };
  const cookAlerts = { ...alertSettings, pushKey: pushPublicKey(), devices: me?.devices ?? 0 };
  return {
    serverTime: new Date().toISOString(), features, cookAlerts,
    ai, user, household, plan, vendor, inventory, riders,
    orders: attach(orderRows, orderItems), vendorOrders: attach(vendorOrderRows, vendorOrderItems), admin,
    preferences, exclusions, slots, shopping, pantry, history, notifications,
  } as unknown as AppState;
}

async function loadAdmin(d: Db): Promise<AppState["admin"]> {
  const [vendors, users, stats, found] = await Promise.all([
    d.q<Vendor>("SELECT * FROM vendors ORDER BY is_demo, business_name"),
    d.q<{ id: string; email: string; name: string; role: string; createdAt: string }>("SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC LIMIT 200"),
    d.one<{ users: number; households: number; plans: number; orders: number; vendors: number }>(
      `SELECT (SELECT count(*)::int FROM users) AS users, (SELECT count(*)::int FROM households) AS households,
              (SELECT count(*)::int FROM weekly_plans) AS plans, (SELECT count(*)::int FROM shopping_requests) AS orders,
              (SELECT count(*)::int FROM vendors) AS vendors`),
    d.q<FoundDish>("SELECT id, name, other_names, source, source_url, status, found_at FROM found_dishes WHERE status IN ('PENDING', 'REJECTED') ORDER BY name LIMIT 500"),
  ]);
  return {
    vendors, users, found,
    stats: stats ?? { users: 0, households: 0, plans: 0, orders: 0, vendors: 0 },
  } as AppState["admin"];
}
