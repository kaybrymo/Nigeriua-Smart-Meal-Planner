import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { newId, type Db } from "../db";

/** All money is stored in kobo (1 naira = 100 kobo) as whole numbers, never as fractions. */
export const toKobo = (naira: number) => Math.round(naira * 100);
export const nairaText = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;

export type LedgerType = "TOPUP" | "ORDER_PAYMENT" | "ORDER_REFUND" | "ORDER_PAYOUT" | "REFERRAL_REWARD" | "WELCOME_BONUS" | "WITHDRAWAL" | "WITHDRAWAL_REVERSAL";

export const TOPUP_MIN_KOBO = 100_00;
export const TOPUP_MAX_KOBO = 500_000_00;

/**
 * Moves money in or out of a wallet and records it in the ledger, inside the caller's transaction.
 * `reference` makes the entry idempotent: a second call with the same reference changes nothing and returns null.
 * A debit that would take the balance below zero throws.
 */
export async function moveMoney(d: Db, userId: string, amountKobo: number, type: LedgerType, description: string,
  opts: { reference?: string; orderId?: string } = {}): Promise<number | null> {
  if (!Number.isInteger(amountKobo) || amountKobo === 0) throw new Error("Invalid wallet amount");
  const id = newId();
  const inserted = await d.run(
    `INSERT INTO wallet_transactions (id, user_id, type, amount_kobo, balance_after_kobo, reference, description, related_order_id)
     VALUES ($1,$2,$3,$4,0,$5,$6,$7) ON CONFLICT (reference) DO NOTHING`,
    [id, userId, type, amountKobo, opts.reference ?? null, description, opts.orderId ?? null]);
  if (!inserted) return null;
  const row = await d.one<{ balance: number }>(
    "UPDATE users SET wallet_kobo = wallet_kobo + $2 WHERE id = $1 AND wallet_kobo + $2 >= 0 RETURNING wallet_kobo::float8 AS balance", [userId, amountKobo]);
  if (!row) throw new InsufficientFunds();
  await d.run("UPDATE wallet_transactions SET balance_after_kobo = $2 WHERE id = $1", [id, row.balance]);
  return row.balance;
}

export class InsufficientFunds extends Error {}

// ---------- settings ----------
export type RewardSettings = {
  referrerRewardKobo: number; friendRewardKobo: number; minTopupKobo: number;
  /** Platform commission on each completed sale, in basis points (500 = 5%). */
  commissionBps: number;
  /** Bank transfer fee charged to the vendor per withdrawal, by amount: up to ₦5,000, up to ₦50,000, above ₦50,000. */
  feeSmallKobo: number; feeMidKobo: number; feeLargeKobo: number;
};
const DEFAULTS: RewardSettings = {
  referrerRewardKobo: 500_00, friendRewardKobo: 200_00, minTopupKobo: 1_000_00,
  commissionBps: 500, feeSmallKobo: 10_00, feeMidKobo: 25_00, feeLargeKobo: 50_00,
};

/** Commission on a sale, rounded to the nearest kobo. */
export const commissionOn = (kobo: number, bps: number) => Math.round((kobo * bps) / 10_000);
/** Transfer fee for a withdrawal of this size. */
export const transferFee = (kobo: number, s: RewardSettings) => (kobo <= 5_000_00 ? s.feeSmallKobo : kobo <= 50_000_00 ? s.feeMidKobo : s.feeLargeKobo);

/** Records money the platform keeps. Idempotent by reference. */
export async function recordPlatformEarning(d: Db, type: "COMMISSION" | "TRANSFER_FEE", amountKobo: number, reference: string, description: string,
  link: { orderId?: string; withdrawalId?: string } = {}): Promise<void> {
  if (amountKobo <= 0) return;
  await d.run("INSERT INTO platform_earnings (id, type, amount_kobo, reference, related_order_id, related_withdrawal_id, description) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (reference) DO NOTHING",
    [newId(), type, amountKobo, reference, link.orderId ?? null, link.withdrawalId ?? null, description]);
}

export async function rewardSettings(d: Db): Promise<RewardSettings> {
  const rows = await d.q<{ key: string; value: string }>("SELECT key, value FROM app_settings WHERE key = ANY($1)", [Object.keys(DEFAULTS)]);
  const out = { ...DEFAULTS };
  for (const r of rows) {
    const n = Number(r.value);
    if (Number.isInteger(n) && n >= 0) (out as Record<string, number>)[r.key] = n;
  }
  return out;
}

// ---------- referrals ----------
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alike characters
export function newReferralCode(): string {
  const bytes = randomBytes(7);
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
}

/** Gives every account a referral code the first time it is needed. */
export async function ensureReferralCode(d: Db, userId: string): Promise<string> {
  const cur = await d.one<{ referralCode: string | null }>("SELECT referral_code FROM users WHERE id = $1", [userId]);
  if (cur?.referralCode) return cur.referralCode;
  for (let i = 0; i < 5; i++) {
    const code = newReferralCode();
    const n = await d.run("UPDATE users SET referral_code = $2 WHERE id = $1 AND referral_code IS NULL AND NOT EXISTS (SELECT 1 FROM users WHERE referral_code = $2)", [userId, code]);
    if (n) return code;
  }
  throw new Error("Could not create a referral code");
}

/**
 * Pays the referral reward once, when the invited person's first qualifying top-up lands.
 * Both sides are credited and notified. Safe to call on every top-up.
 */
async function rewardReferral(d: Db, referredId: string, topupKobo: number): Promise<void> {
  const s = await rewardSettings(d);
  if (topupKobo < s.minTopupKobo) return;
  const claimed = await d.one<{ id: string; referrerId: string }>(
    "UPDATE referrals SET status = 'REWARDED', rewarded_at = now(), referrer_reward_kobo = $2, friend_reward_kobo = $3 WHERE referred_id = $1 AND status = 'PENDING' RETURNING id, referrer_id",
    [referredId, s.referrerRewardKobo, s.friendRewardKobo]);
  if (!claimed) return;
  const friend = await d.one<{ name: string }>("SELECT name FROM users WHERE id = $1", [referredId]);
  const note = (userId: string, title: string, message: string) =>
    d.run("INSERT INTO notifications (id, user_id, type, title, message) VALUES ($1,$2,'SYSTEM',$3,$4)", [newId(), userId, title, message]);
  if (s.referrerRewardKobo > 0) {
    await moveMoney(d, claimed.referrerId, s.referrerRewardKobo, "REFERRAL_REWARD", `Reward for inviting ${friend?.name ?? "a friend"}`, { reference: `REF-${claimed.id}-referrer` });
    await note(claimed.referrerId, "Referral reward received", `${friend?.name ?? "Your friend"} joined and funded their wallet. ${nairaText(s.referrerRewardKobo)} has been added to your wallet.`);
  }
  if (s.friendRewardKobo > 0) {
    await moveMoney(d, referredId, s.friendRewardKobo, "WELCOME_BONUS", "Welcome bonus for joining with a referral code", { reference: `REF-${claimed.id}-friend` });
    await note(referredId, "Welcome bonus received", `${nairaText(s.friendRewardKobo)} has been added to your wallet for joining with a referral code.`);
  }
}

// ---------- payment gateways: Paystack and Flutterwave ----------
export type Provider = "paystack" | "flutterwave";
const PAYSTACK = () => (process.env.PAYSTACK_BASE_URL || "https://api.paystack.co").replace(/\/$/, "");
const FLUTTERWAVE = () => (process.env.FLUTTERWAVE_BASE_URL || "https://api.flutterwave.com").replace(/\/$/, "");
const KEY: Record<Provider, () => string | undefined> = {
  paystack: () => process.env.PAYSTACK_SECRET_KEY,
  flutterwave: () => process.env.FLUTTERWAVE_SECRET_KEY,
};

/** Gateways the site owner has switched on by setting their secret key. */
export function enabledProviders(): Provider[] {
  return (["paystack", "flutterwave"] as Provider[]).filter((p) => !!KEY[p]());
}

async function gateway<T>(provider: Provider, path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const key = KEY[provider]();
  if (!key) throw new Error(`${provider} secret key is not set`);
  const base = provider === "paystack" ? PAYSTACK() : FLUTTERWAVE();
  const res = await fetch(`${base}${path}`, {
    method: init?.method ?? "GET",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { status?: boolean | string; message?: string; data?: T } | null;
  const ok = json?.status === true || json?.status === "success";
  if (!res.ok || !ok || !json?.data) throw new Error(`${provider} request failed: ${json?.message ?? res.status}`);
  return json.data;
}

export async function startTopup(d: Db, user: { id: string; email: string; name: string }, amountKobo: number, callbackUrl: string, provider: Provider): Promise<string> {
  const reference = `NSMP-${newId()}`;
  await d.run("INSERT INTO payments (id, user_id, reference, amount_kobo, status, purpose, provider) VALUES ($1,$2,$3,$4,'PENDING','TOPUP',$5)", [newId(), user.id, reference, amountKobo, provider]);
  if (provider === "paystack") {
    const data = await gateway<{ authorization_url: string }>("paystack", "/transaction/initialize", {
      method: "POST",
      body: { email: user.email, amount: amountKobo, currency: "NGN", reference, callback_url: callbackUrl, metadata: { purpose: "wallet_topup" } },
    });
    return data.authorization_url;
  }
  // Flutterwave takes the amount in naira, not kobo.
  const data = await gateway<{ link: string }>("flutterwave", "/v3/payments", {
    method: "POST",
    body: { tx_ref: reference, amount: amountKobo / 100, currency: "NGN", redirect_url: callbackUrl, customer: { email: user.email, name: user.name }, customizations: { title: "Smart Meal Planner wallet" } },
  });
  return data.link;
}

/** What the gateway says about a payment, in one shape: state, amount in kobo, currency, reference. */
type Verified = { state: "success" | "failed" | "pending"; amountKobo: number; currency: string; reference: string };

async function verifyWithGateway(provider: Provider, reference: string): Promise<Verified> {
  if (provider === "paystack") {
    const v = await gateway<{ status: string; amount: number; currency: string; reference: string }>("paystack", `/transaction/verify/${encodeURIComponent(reference)}`);
    const state = v.status === "success" ? "success" : ["failed", "abandoned", "reversed"].includes(v.status) ? "failed" : "pending";
    return { state, amountKobo: v.amount, currency: v.currency, reference: v.reference };
  }
  const v = await gateway<{ status: string; amount: number; currency: string; tx_ref: string }>("flutterwave", `/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`);
  const state = v.status === "successful" ? "success" : v.status === "failed" ? "failed" : "pending";
  return { state, amountKobo: Math.round(v.amount * 100), currency: v.currency, reference: v.tx_ref };
}

/**
 * Confirms a payment with its gateway and credits the wallet exactly once.
 * The amount credited is the amount recorded when the payment was started, and only if the gateway reports
 * the same reference as successful, in naira, for at least that amount. Nothing from the browser is trusted.
 */
export async function settlePayment(d: Db, reference: string): Promise<"credited" | "already" | "pending" | "failed" | "unknown"> {
  const pay = await d.one<{ id: string; userId: string; amountKobo: number; status: string; provider: Provider }>(
    "SELECT id, user_id, amount_kobo::float8 AS amount_kobo, status, provider FROM payments WHERE reference = $1 FOR UPDATE", [reference]);
  if (!pay) return "unknown";
  if (pay.status === "SUCCESS") return "already";
  let v: Verified;
  try {
    v = await verifyWithGateway(pay.provider === "flutterwave" ? "flutterwave" : "paystack", reference);
  } catch (e) {
    console.warn("payment verify failed", (e as Error).message);
    return "pending";
  }
  if (v.reference !== reference) return "failed";
  if (v.state === "success") {
    if (v.currency !== "NGN" || v.amountKobo < pay.amountKobo) {
      await d.run("UPDATE payments SET status = 'FAILED' WHERE id = $1", [pay.id]);
      console.error("Payment amount or currency mismatch", reference);
      return "failed";
    }
    await d.run("UPDATE payments SET status = 'SUCCESS', paid_at = now() WHERE id = $1", [pay.id]);
    await moveMoney(d, pay.userId, pay.amountKobo, "TOPUP", `Wallet top-up through ${pay.provider === "flutterwave" ? "Flutterwave" : "Paystack"}`, { reference });
    await d.run("INSERT INTO notifications (id, user_id, type, title, message) VALUES ($1,$2,'SYSTEM',$3,$4)",
      [newId(), pay.userId, "Wallet funded", `${nairaText(pay.amountKobo)} has been added to your wallet.`]);
    await rewardReferral(d, pay.userId, pay.amountKobo);
    return "credited";
  }
  if (v.state === "failed") {
    await d.run("UPDATE payments SET status = 'FAILED' WHERE id = $1", [pay.id]);
    return "failed";
  }
  return "pending";
}

const sameText = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Paystack signs webhook calls with HMAC-SHA512 of the raw body, using the secret key. */
export function validPaystackSignature(rawBody: string, signature: string | null): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !signature) return false;
  return sameText(createHmac("sha512", key).update(rawBody).digest("hex"), signature);
}

/** Flutterwave sends back the secret hash the owner chose in the Flutterwave dashboard, in the verif-hash header. */
export function validFlutterwaveHash(header: string | null): boolean {
  const hash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!hash || !header) return false;
  return sameText(hash, header);
}
