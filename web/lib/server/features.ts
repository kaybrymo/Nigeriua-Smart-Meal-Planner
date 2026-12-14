import "server-only";
import { NextResponse } from "next/server";
import type { Db } from "../db";
import { db } from "../db";

/**
 * The market switch. While it is off, everything to do with selling and money is hidden and refused:
 * vendors, riders, the marketplace, orders, the wallet, payments, withdrawals, commission and referrals.
 * The code and the data stay in place, so switching it back on brings everything back as it was.
 * It starts off until an administrator switches it on from System status.
 */
export const MARKET_SETTING = "marketEnabled";

export async function marketEnabled(d: Db): Promise<boolean> {
  const row = await d.one<{ value: string }>("SELECT value FROM app_settings WHERE key = $1", [MARKET_SETTING]);
  return row?.value === "1";
}

/** Actions that belong to the market. They are refused while the market is switched off. */
export const MARKET_ACTIONS = new Set([
  "matchVendors", "submitOrder", "payOrder", "cancelOrder", "deleteOrder", "revalidateOrder", "hideOrder", "clearCompletedOrders",
  "requestWithdrawal", "cancelWithdrawal", "rejectWithdrawal", "saveRewardSettings",
  "registerVendor", "updateVendor", "saveInventoryItem", "deleteInventoryItem", "uploadInventoryCsv", "updateOrderStatus", "createSampleOrder",
  "saveRider", "deleteRider", "setVendorStatus", "resetDemoData",
]);

export const MARKET_OFF_MESSAGE = "The market is switched off, so ordering, the wallet and vendors are not available right now.";

/** For API routes that only serve the market: a 403 response while it is off, otherwise null. */
export async function marketOffResponse(): Promise<NextResponse | null> {
  return (await marketEnabled(await db())) ? null : NextResponse.json({ ok: false, error: MARKET_OFF_MESSAGE }, { status: 403 });
}
