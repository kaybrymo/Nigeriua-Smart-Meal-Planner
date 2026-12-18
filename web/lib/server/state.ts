import "server-only";
import type { Db } from "../db";
import { cookAlertSettings, pushPublicKey } from "./cook-alerts";
import { marketEnabled } from "./features";
import { payoutProvider, withdrawableKobo } from "./payouts";
import { enabledProviders, ensureReferralCode, rewardSettings } from "./wallet";
import type { Withdrawal, AppState, Catalog, Household, InventoryItem, Order, OrderItem, SessionUser, Vendor, WeeklyPlan, Rider } from "../types";

export async function loadCatalog(d: Db): Promise<Catalog> {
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

async function withItems(d: Db, orders: Omit<Order, "items">[]): Promise<Order[]> {
  if (!orders.length) return [];
  const items = await d.q<OrderItem>("SELECT * FROM shopping_request_items WHERE request_id = ANY($1)", [orders.map((o) => o.id)]);
  return orders.map((o) => ({ ...o, items: items.filter((i) => i.requestId === o.id) }));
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

export async function loadState(d: Db, user: SessionUser, actingVendorId?: string | null): Promise<AppState> {
  const [household, preferences, exclusions, plan, pantry, history, notifications, orderRows, vendor] = await Promise.all([
    d.one<Household>("SELECT * FROM households WHERE user_id = $1", [user.id]),
    d.q("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [user.id]),
    d.q("SELECT id, item_name, reason, is_temporary_unavailable, created_at FROM meal_exclusions WHERE user_id = $1 ORDER BY created_at DESC", [user.id]),
    d.one<WeeklyPlan>("SELECT id, title, start_date, is_active, created_at FROM weekly_plans WHERE user_id = $1 AND is_active ORDER BY created_at DESC LIMIT 1", [user.id]),
    d.q("SELECT id, name, category, quantity, is_available, created_at FROM pantry_items WHERE user_id = $1 ORDER BY category, name", [user.id]),
    d.q("SELECT * FROM meal_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 150", [user.id]),
    d.q("SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 80", [user.id]),
    d.q<Omit<Order, "items">>("SELECT *, paid_kobo::float8 AS paid_kobo, commission_kobo::float8 AS commission_kobo FROM shopping_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 60", [user.id]),
    resolveVendor(d, user, actingVendorId),
  ]);
  const own = await d.one<{ has: boolean }>("SELECT gemini_key_enc IS NOT NULL AS has FROM users WHERE id = $1", [user.id]);
  const ai = { ownKey: !!own?.has, sharedKey: !!process.env.GEMINI_API_KEY };
  const [bal, transactions, referralCode, referrals, rewards] = await Promise.all([
    d.one<{ balance: number }>("SELECT wallet_kobo::float8 AS balance FROM users WHERE id = $1", [user.id]),
    d.q("SELECT id, type, amount_kobo::float8 AS amount_kobo, balance_after_kobo::float8 AS balance_after_kobo, description, related_order_id, created_at FROM wallet_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 60", [user.id]),
    ensureReferralCode(d, user.id),
    d.q("SELECT u.name, r.status, r.referrer_reward_kobo::float8 AS reward_kobo, r.created_at FROM referrals r JOIN users u ON u.id = r.referred_id WHERE r.referrer_id = $1 ORDER BY r.created_at DESC LIMIT 100", [user.id]),
    rewardSettings(d),
  ]);
  const ownsVendor = await d.one("SELECT 1 AS ok FROM vendors WHERE user_id = $1 AND NOT is_demo", [user.id]);
  const payout = ownsVendor ? {
    provider: payoutProvider(),
    bank: await d.one<{ bankCode: string; bankName: string; accountNumber: string; accountName: string }>("SELECT bank_code, bank_name, account_number, account_name FROM bank_accounts WHERE user_id = $1", [user.id]),
    withdrawableKobo: await withdrawableKobo(d, user.id),
    withdrawals: await d.q("SELECT id, amount_kobo::float8 AS amount_kobo, fee_kobo::float8 AS fee_kobo, status, bank_name, account_number, account_name, failure_reason, created_at, completed_at FROM withdrawals WHERE user_id = $1 ORDER BY created_at DESC LIMIT 30", [user.id]),
  } : null;
  const wallet = { balanceKobo: bal?.balance ?? 0, transactions, providers: enabledProviders(), referralCode, referrals, rewards, payout };
  const tester = vendor ? isDemoTester(user, vendor) : false;
  const [slots, shopping, orders, inventory, vendorOrderRows, riders] = await Promise.all([
    plan ? d.q("SELECT * FROM meal_slots WHERE plan_id = $1 ORDER BY day_of_week", [plan.id]) : [],
    plan ? d.q("SELECT * FROM shopping_list_items WHERE plan_id = $1 ORDER BY category, item_name", [plan.id]) : [],
    withItems(d, orderRows),
    vendor ? d.q<InventoryItem>("SELECT * FROM vendor_inventory WHERE vendor_id = $1 ORDER BY category, product_name", [vendor.id]) : [],
    vendor
      ? isDemoTester(user, vendor)
        ? d.q<Omit<Order, "items">>("SELECT *, paid_kobo::float8 AS paid_kobo, commission_kobo::float8 AS commission_kobo FROM shopping_requests WHERE vendor_id = $1 AND user_id = $2 AND NOT hidden_by_vendor ORDER BY created_at DESC LIMIT 100", [vendor.id, user.id])
        : d.q<Omit<Order, "items">>("SELECT *, paid_kobo::float8 AS paid_kobo, commission_kobo::float8 AS commission_kobo FROM shopping_requests WHERE vendor_id = $1 AND NOT hidden_by_vendor ORDER BY created_at DESC LIMIT 100", [vendor.id])
      : [],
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
  ]);
  const vendorOrders = await withItems(d, vendorOrderRows);

  let admin: AppState["admin"] = null;
  if (user.role === "admin") {
    const [vendors, users, stats] = await Promise.all([
      d.q<Vendor>("SELECT * FROM vendors ORDER BY is_demo, business_name"),
      d.q<{ id: string; email: string; name: string; role: string; createdAt: string }>("SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC LIMIT 200"),
      d.one<{ users: number; households: number; plans: number; orders: number; vendors: number }>(
        `SELECT (SELECT count(*)::int FROM users) AS users, (SELECT count(*)::int FROM households) AS households,
                (SELECT count(*)::int FROM weekly_plans) AS plans, (SELECT count(*)::int FROM shopping_requests) AS orders,
                (SELECT count(*)::int FROM vendors) AS vendors`),
    ]);
    const withdrawals = await d.q<Withdrawal>(`SELECT w.id, w.amount_kobo::float8 AS amount_kobo, w.fee_kobo::float8 AS fee_kobo, w.status, w.bank_name, w.account_number, w.account_name, w.failure_reason, w.created_at, w.completed_at,
        u.email AS user_email, COALESCE((SELECT business_name FROM vendors v WHERE v.user_id = w.user_id AND NOT v.is_demo ORDER BY created_at LIMIT 1), u.name) AS vendor_name
      FROM withdrawals w JOIN users u ON u.id = w.user_id ORDER BY (w.status IN ('PENDING_APPROVAL','PROCESSING')) DESC, w.created_at DESC LIMIT 100`);
    const earnings = (await d.one<{ commissionKobo: number; feesKobo: number; last30CommissionKobo: number }>(
      `SELECT COALESCE(sum(amount_kobo) FILTER (WHERE type = 'COMMISSION'), 0)::float8 AS commission_kobo,
              COALESCE(sum(amount_kobo) FILTER (WHERE type = 'TRANSFER_FEE'), 0)::float8 AS fees_kobo,
              COALESCE(sum(amount_kobo) FILTER (WHERE type = 'COMMISSION' AND created_at > now() - interval '30 days'), 0)::float8 AS last30_commission_kobo
       FROM platform_earnings`)) ?? { commissionKobo: 0, feesKobo: 0, last30CommissionKobo: 0 };
    admin = { earnings, withdrawals, vendors, users, stats: stats ?? { users: 0, households: 0, plans: 0, orders: 0, vendors: 0 } };
  }

  const features = { market: await marketEnabled(d) };
  const cookAlerts = { ...(await cookAlertSettings(d, user.id)), pushKey: pushPublicKey(),
    devices: (await d.one<{ n: number }>("SELECT count(*)::int AS n FROM push_subscriptions WHERE user_id = $1", [user.id]))?.n ?? 0 };
  return {
    serverTime: new Date().toISOString(), features, cookAlerts,
    ai, wallet, user, household, plan, vendor, inventory, riders, orders, vendorOrders, admin,
    preferences, exclusions, slots, shopping, pantry, history, notifications,
  } as unknown as AppState;
}
