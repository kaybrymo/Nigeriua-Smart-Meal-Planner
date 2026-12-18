import "server-only";
import type { Db } from "../db";
import { cookAlertSettings, pushPublicKey } from "./cook-alerts";
import { MARKET_SETTING } from "./features";
import { payoutProvider, withdrawableKobo } from "./payouts";
import { enabledProviders, ensureReferralCode, rewardSettings } from "./wallet";
import type { Withdrawal, AppState, Catalog, Household, InventoryItem, Order, OrderItem, SessionUser, Vendor, WeeklyPlan, Rider } from "../types";

// The dish catalog rarely changes and is the same for everyone, so each server keeps a copy for a minute
// instead of re-reading six tables on every page load. Catalog edits call forgetCatalog().
const CATALOG_TTL_MS = 60_000;
let catalogCache: { at: number; value: Promise<Catalog> } | null = null;

export function forgetCatalog(): void {
  catalogCache = null;
}

export function loadCatalog(d: Db): Promise<Catalog> {
  if (catalogCache && Date.now() - catalogCache.at < CATALOG_TTL_MS) return catalogCache.value;
  const value = readCatalog(d);
  catalogCache = { at: Date.now(), value };
  value.catch(() => { if (catalogCache?.value === value) catalogCache = null; });
  return value;
}

async function readCatalog(d: Db): Promise<Catalog> {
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
const ORDER_COLS = "*, paid_kobo::float8 AS paid_kobo, commission_kobo::float8 AS commission_kobo";

const attach = (orders: Omit<Order, "items">[], items: OrderItem[]): Order[] =>
  orders.map((o) => ({ ...o, items: items.filter((i) => i.requestId === o.id) }));

/**
 * Everything the app shows for one person. Each round trip to the database costs time, so the
 * queries are grouped: one round for everything every user needs, and a second only for vendors,
 * administrators and the rare first-time referral code.
 */
export async function loadState(d: Db, user: SessionUser, actingVendorId?: string | null): Promise<AppState> {
  const [household, preferences, exclusions, plan, pantry, history, notifications, orderRows, orderItems, vendor,
    me, transactions, referrals, rewards, slots, shopping, alertSettings] = await Promise.all([
    d.one<Household>("SELECT * FROM households WHERE user_id = $1", [user.id]),
    d.q("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [user.id]),
    d.q("SELECT id, item_name, reason, is_temporary_unavailable, created_at FROM meal_exclusions WHERE user_id = $1 ORDER BY created_at DESC", [user.id]),
    d.one<WeeklyPlan>("SELECT id, title, start_date, is_active, created_at FROM weekly_plans WHERE user_id = $1 AND is_active ORDER BY created_at DESC LIMIT 1", [user.id]),
    d.q("SELECT id, name, category, quantity, is_available, created_at FROM pantry_items WHERE user_id = $1 ORDER BY category, name", [user.id]),
    d.q("SELECT * FROM meal_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 150", [user.id]),
    d.q("SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 80", [user.id]),
    d.q<Omit<Order, "items">>(`SELECT ${ORDER_COLS} FROM shopping_requests WHERE user_id = $1 ORDER BY created_at DESC, id LIMIT 60`, [user.id]),
    d.q<OrderItem>("SELECT * FROM shopping_request_items WHERE request_id IN (SELECT id FROM shopping_requests WHERE user_id = $1 ORDER BY created_at DESC, id LIMIT 60)", [user.id]),
    resolveVendor(d, user, actingVendorId),
    d.one<{ hasKey: boolean; balance: number; referralCode: string | null; ownsVendor: boolean; market: string | null; devices: number }>(
      `SELECT gemini_key_enc IS NOT NULL AS has_key, wallet_kobo::float8 AS balance, referral_code,
              EXISTS (SELECT 1 FROM vendors WHERE user_id = $1 AND NOT is_demo) AS owns_vendor,
              (SELECT value FROM app_settings WHERE key = $2) AS market,
              (SELECT count(*)::int FROM push_subscriptions WHERE user_id = $1) AS devices
       FROM users WHERE id = $1`, [user.id, MARKET_SETTING]),
    d.q("SELECT id, type, amount_kobo::float8 AS amount_kobo, balance_after_kobo::float8 AS balance_after_kobo, description, related_order_id, created_at FROM wallet_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 60", [user.id]),
    d.q("SELECT u.name, r.status, r.referrer_reward_kobo::float8 AS reward_kobo, r.created_at FROM referrals r JOIN users u ON u.id = r.referred_id WHERE r.referrer_id = $1 ORDER BY r.created_at DESC LIMIT 100", [user.id]),
    rewardSettings(d),
    d.q(`SELECT * FROM meal_slots WHERE plan_id = ${ACTIVE_PLAN} ORDER BY day_of_week`, [user.id]),
    d.q(`SELECT * FROM shopping_list_items WHERE plan_id = ${ACTIVE_PLAN} ORDER BY category, item_name`, [user.id]),
    cookAlertSettings(d, user.id),
  ]);
  const ai = { ownKey: !!me?.hasKey, sharedKey: !!process.env.GEMINI_API_KEY };
  const tester = vendor ? isDemoTester(user, vendor) : false;
  const vendorOrderFilter = tester ? "vendor_id = $1 AND user_id = $2 AND NOT hidden_by_vendor" : "vendor_id = $1 AND NOT hidden_by_vendor";
  const none = Promise.resolve(null);

  const [referralCode, inventory, vendorOrderRows, vendorOrderItems, riders, payout, admin] = await Promise.all([
    me?.referralCode ?? ensureReferralCode(d, user.id),
    vendor ? d.q<InventoryItem>("SELECT * FROM vendor_inventory WHERE vendor_id = $1 ORDER BY category, product_name", [vendor.id]) : [],
    vendor ? d.q<Omit<Order, "items">>(`SELECT ${ORDER_COLS} FROM shopping_requests WHERE ${vendorOrderFilter} ORDER BY created_at DESC, id LIMIT 100`, [vendor.id, user.id]) : [],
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
    me?.ownsVendor ? loadPayout(d, user.id) : none,
    user.role === "admin" ? loadAdmin(d) : none,
  ]);

  const wallet = { balanceKobo: me?.balance ?? 0, transactions, providers: enabledProviders(), referralCode, referrals, rewards, payout };
  const features = { market: me?.market === "1" };
  const cookAlerts = { ...alertSettings, pushKey: pushPublicKey(), devices: me?.devices ?? 0 };
  return {
    serverTime: new Date().toISOString(), features, cookAlerts,
    ai, wallet, user, household, plan, vendor, inventory, riders,
    orders: attach(orderRows, orderItems), vendorOrders: attach(vendorOrderRows, vendorOrderItems), admin,
    preferences, exclusions, slots, shopping, pantry, history, notifications,
  } as unknown as AppState;
}

async function loadPayout(d: Db, userId: string) {
  const [bank, withdrawable, withdrawals] = await Promise.all([
    d.one<{ bankCode: string; bankName: string; accountNumber: string; accountName: string }>("SELECT bank_code, bank_name, account_number, account_name FROM bank_accounts WHERE user_id = $1", [userId]),
    withdrawableKobo(d, userId),
    d.q("SELECT id, amount_kobo::float8 AS amount_kobo, fee_kobo::float8 AS fee_kobo, status, bank_name, account_number, account_name, failure_reason, created_at, completed_at FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30", [userId]),
  ]);
  return { provider: payoutProvider(), bank, withdrawableKobo: withdrawable, withdrawals };
}

async function loadAdmin(d: Db): Promise<AppState["admin"]> {
  const [vendors, users, stats, withdrawals, earnings] = await Promise.all([
    d.q<Vendor>("SELECT * FROM vendors ORDER BY is_demo, business_name"),
    d.q<{ id: string; email: string; name: string; role: string; createdAt: string }>("SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC LIMIT 200"),
    d.one<{ users: number; households: number; plans: number; orders: number; vendors: number }>(
      `SELECT (SELECT count(*)::int FROM users) AS users, (SELECT count(*)::int FROM households) AS households,
              (SELECT count(*)::int FROM weekly_plans) AS plans, (SELECT count(*)::int FROM shopping_requests) AS orders,
              (SELECT count(*)::int FROM vendors) AS vendors`),
    d.q<Withdrawal>(`SELECT w.id, w.amount_kobo::float8 AS amount_kobo, w.fee_kobo::float8 AS fee_kobo, w.status, w.bank_name, w.account_number, w.account_name, w.failure_reason, w.created_at, w.completed_at,
        u.email AS user_email, COALESCE((SELECT business_name FROM vendors v WHERE v.user_id = w.user_id AND NOT v.is_demo ORDER BY created_at LIMIT 1), u.name) AS vendor_name
      FROM withdrawals w JOIN users u ON u.id = w.user_id ORDER BY (w.status IN ('PENDING_APPROVAL','PROCESSING')) DESC, w.created_at DESC LIMIT 100`),
    d.one<{ commissionKobo: number; feesKobo: number; last30CommissionKobo: number }>(
      `SELECT COALESCE(sum(amount_kobo) FILTER (WHERE type = 'COMMISSION'), 0)::float8 AS commission_kobo,
              COALESCE(sum(amount_kobo) FILTER (WHERE type = 'TRANSFER_FEE'), 0)::float8 AS fees_kobo,
              COALESCE(sum(amount_kobo) FILTER (WHERE type = 'COMMISSION' AND created_at > now() - interval '30 days'), 0)::float8 AS last30_commission_kobo
       FROM platform_earnings`),
  ]);
  return {
    earnings: earnings ?? { commissionKobo: 0, feesKobo: 0, last30CommissionKobo: 0 }, withdrawals, vendors, users,
    stats: stats ?? { users: 0, households: 0, plans: 0, orders: 0, vendors: 0 },
  } as AppState["admin"];
}
