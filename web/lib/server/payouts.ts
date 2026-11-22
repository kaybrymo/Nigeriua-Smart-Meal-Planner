import "server-only";
import { newId, tx, type Db } from "../db";
import { enabledProviders, moveMoney, nairaText, recordPlatformEarning, type Provider } from "./wallet";

/**
 * Withdrawals from a vendor's wallet to a Nigerian bank account.
 *
 * Rules:
 * - Only money earned from completed sales (ORDER_PAYOUT) can be withdrawn, so a card top-up
 *   cannot be cashed straight out to a bank.
 * - The amount leaves the wallet when the request is made and is held until an administrator
 *   approves it. A rejected or failed withdrawal is returned to the wallet in full, once.
 * - The bank's own account name is fetched from the gateway; the vendor cannot type it.
 */
export const WITHDRAW_MIN_KOBO = 1_000_00;
export const WITHDRAW_MAX_KOBO = 1_000_000_00;

const BASE: Record<Provider, () => string> = {
  paystack: () => (process.env.PAYSTACK_BASE_URL || "https://api.paystack.co").replace(/\/$/, ""),
  flutterwave: () => (process.env.FLUTTERWAVE_BASE_URL || "https://api.flutterwave.com").replace(/\/$/, ""),
};
const SECRET: Record<Provider, () => string | undefined> = {
  paystack: () => process.env.PAYSTACK_SECRET_KEY,
  flutterwave: () => process.env.FLUTTERWAVE_SECRET_KEY,
};

/** The gateway answered and said no: the transfer definitely did not happen. */
export class GatewayRefused extends Error {}
/** No clear answer (timeout, network): the transfer may or may not have happened. */
export class GatewayUnclear extends Error {}

async function call<T>(provider: Provider, path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const key = SECRET[provider]();
  if (!key) throw new GatewayRefused(`${provider} is not set up`);
  let res: Response;
  try {
    res = await fetch(`${BASE[provider]()}${path}`, {
      method: init?.method ?? "GET",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: init?.body ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
  } catch (e) {
    throw new GatewayUnclear((e as Error).message);
  }
  if (res.status >= 500) throw new GatewayUnclear(`${provider} returned ${res.status}`);
  const json = (await res.json().catch(() => null)) as { status?: boolean | string; message?: string; data?: T } | null;
  const ok = json?.status === true || json?.status === "success";
  if (!res.ok || !ok || json?.data === undefined) throw new GatewayRefused(json?.message || `${provider} returned ${res.status}`);
  return json.data as T;
}

/** The gateway used for bank payouts: Paystack if it is switched on, otherwise Flutterwave. */
export const payoutProvider = (): Provider | null => enabledProviders()[0] ?? null;

// ---------- banks ----------
export type Bank = { code: string; name: string };
const bankCache: Partial<Record<Provider, { at: number; banks: Bank[] }>> = {};

export async function listBanks(provider: Provider): Promise<Bank[]> {
  const hit = bankCache[provider];
  if (hit && Date.now() - hit.at < 6 * 3600_000) return hit.banks;
  const raw = provider === "paystack"
    ? await call<{ name: string; code: string; active?: boolean }[]>("paystack", "/bank?country=nigeria&currency=NGN&perPage=200")
    : await call<{ name: string; code: string }[]>("flutterwave", "/v3/banks/NG");
  const banks = raw.filter((b) => (b as { active?: boolean }).active !== false && b.code && b.name)
    .map((b) => ({ code: String(b.code), name: b.name.trim() }))
    .sort((a, b) => a.name.localeCompare(b.name));
  bankCache[provider] = { at: Date.now(), banks };
  return banks;
}

/** Asks the bank for the name on the account. */
export async function resolveAccount(provider: Provider, bankCode: string, accountNumber: string): Promise<string> {
  const data = provider === "paystack"
    ? await call<{ account_name: string }>("paystack", `/bank/resolve?account_number=${encodeURIComponent(accountNumber)}&bank_code=${encodeURIComponent(bankCode)}`)
    : await call<{ account_name: string }>("flutterwave", "/v3/accounts/resolve", { method: "POST", body: { account_number: accountNumber, account_bank: bankCode } });
  const name = (data.account_name || "").trim();
  if (!name) throw new GatewayRefused("The bank did not return an account name");
  return name;
}

// ---------- withdrawals ----------
type Withdrawal = {
  id: string; userId: string; amountKobo: number; feeKobo: number; status: string; provider: Provider | null; reference: string;
  providerTransferId: string | null; bankCode: string; bankName: string; accountNumber: string; accountName: string;
};

/** Sales earnings not yet withdrawn, capped by the current balance. */
export async function withdrawableKobo(d: Db, userId: string): Promise<number> {
  const r = await d.one<{ balance: number; earned: number; committed: number }>(
    `SELECT u.wallet_kobo::float8 AS balance,
       COALESCE((SELECT sum(amount_kobo) FROM wallet_transactions WHERE user_id = u.id AND type = 'ORDER_PAYOUT'), 0)::float8 AS earned,
       COALESCE((SELECT sum(amount_kobo) FROM withdrawals WHERE user_id = u.id AND status NOT IN ('FAILED', 'REJECTED')), 0)::float8 AS committed
     FROM users u WHERE u.id = $1`, [userId]);
  if (!r) return 0;
  return Math.max(0, Math.min(r.balance, r.earned - r.committed));
}

const note = (d: Db, userId: string, title: string, message: string) =>
  d.run("INSERT INTO notifications (id, user_id, type, title, message) VALUES ($1,$2,'SYSTEM',$3,$4)", [newId(), userId, title, message]);

/** Records the final result of a withdrawal. Runs once: later calls for the same withdrawal do nothing. */
export async function finishWithdrawal(d: Db, id: string, outcome: "COMPLETED" | "FAILED" | "REJECTED", reason?: string): Promise<boolean> {
  const w = await d.one<Withdrawal>("SELECT *, amount_kobo::float8 AS amount_kobo, fee_kobo::float8 AS fee_kobo FROM withdrawals WHERE id = $1 FOR UPDATE", [id]);
  if (!w || ["COMPLETED", "FAILED", "REJECTED"].includes(w.status)) return false;
  await d.run(
    `UPDATE withdrawals SET status = $2, failure_reason = $3, completed_at = CASE WHEN $2 = 'COMPLETED' THEN now() ELSE completed_at END,
       decided_at = COALESCE(decided_at, now()) WHERE id = $1`, [id, outcome, reason ?? null]);
  const amount = nairaText(w.amountKobo);
  if (outcome === "COMPLETED") {
    await recordPlatformEarning(d, "TRANSFER_FEE", w.feeKobo, `WD-${id}-fee`, `Transfer fee on a withdrawal to ${w.bankName}`, { withdrawalId: id });
    await note(d, w.userId, "Withdrawal sent", `${nairaText(w.amountKobo - w.feeKobo)} (${amount} less a ${nairaText(w.feeKobo)} transfer fee) has been sent to ${w.accountName}, ${w.bankName} (${w.accountNumber.slice(-4).padStart(10, "•")}).`);
  } else {
    await moveMoney(d, w.userId, w.amountKobo, "WITHDRAWAL_REVERSAL", `Withdrawal ${outcome === "REJECTED" ? "declined" : "failed"}: money returned`, { reference: `WD-${id}-reversal` });
    await note(d, w.userId, outcome === "REJECTED" ? "Withdrawal declined" : "Withdrawal failed",
      `Your withdrawal of ${amount} did not go through${reason ? `: ${reason}` : ""}. The money is back in your wallet.`);
  }
  return true;
}

/**
 * Sends an approved withdrawal to the bank. Done in three steps so the database never holds a lock
 * while waiting on the gateway: mark it as being sent, call the gateway, then record the answer.
 */
export async function sendWithdrawal(id: string, adminId: string): Promise<{ status: string; message: string }> {
  const provider = payoutProvider();
  if (!provider) return { status: "error", message: "No payment gateway is switched on, so money cannot be sent." };

  const w = await tx(async (d) => {
    const row = await d.one<Withdrawal>("SELECT *, amount_kobo::float8 AS amount_kobo, fee_kobo::float8 AS fee_kobo FROM withdrawals WHERE id = $1 FOR UPDATE", [id]);
    if (!row || row.status !== "PENDING_APPROVAL") return null;
    await d.run("UPDATE withdrawals SET status = 'PROCESSING', provider = $2, decided_at = now(), decided_by = $3 WHERE id = $1", [id, provider, adminId]);
    return row;
  });
  if (!w) return { status: "error", message: "This withdrawal is no longer waiting for approval." };

  try {
    let transferId: string;
    if (provider === "paystack") {
      const recipient = await call<{ recipient_code: string }>("paystack", "/transferrecipient", {
        method: "POST", body: { type: "nuban", name: w.accountName, account_number: w.accountNumber, bank_code: w.bankCode, currency: "NGN" },
      });
      const t = await call<{ status: string; transfer_code: string }>("paystack", "/transfer", {
        method: "POST", body: { source: "balance", amount: w.amountKobo - w.feeKobo, recipient: recipient.recipient_code, reference: w.reference, reason: "Smart Meal Planner vendor payout" },
      });
      if (t.status === "otp") throw new GatewayRefused("Paystack is asking for an OTP. Turn off OTP for transfers in the Paystack dashboard, then try again");
      transferId = t.transfer_code;
    } else {
      const t = await call<{ id: number; status: string }>("flutterwave", "/v3/transfers", {
        method: "POST", body: { account_bank: w.bankCode, account_number: w.accountNumber, amount: (w.amountKobo - w.feeKobo) / 100, currency: "NGN", debit_currency: "NGN", narration: "Smart Meal Planner vendor payout", reference: w.reference },
      });
      transferId = String(t.id);
    }
    await tx((d) => d.run("UPDATE withdrawals SET provider_transfer_id = $2 WHERE id = $1", [id, transferId]));
    return { status: "PROCESSING", message: "Sent to the bank. It will show as completed once the bank confirms." };
  } catch (e) {
    if (e instanceof GatewayRefused) {
      await tx((d) => finishWithdrawal(d, id, "FAILED", e.message));
      return { status: "FAILED", message: `The transfer was refused: ${e.message}. The money has been returned to the vendor's wallet.` };
    }
    // Unclear: the transfer may have gone through. Leave it as processing; "Check status" settles it.
    console.error("withdrawal outcome unclear", id, (e as Error).message);
    return { status: "PROCESSING", message: "We could not confirm whether the transfer went out. Use Check status in a few minutes." };
  }
}

/** Asks the gateway what happened to a withdrawal that is being sent, and records a final result if there is one. */
export async function checkWithdrawal(id: string): Promise<string> {
  const w = await tx((d) => d.one<Withdrawal>("SELECT *, amount_kobo::float8 AS amount_kobo, fee_kobo::float8 AS fee_kobo FROM withdrawals WHERE id = $1", [id]));
  if (!w) return "unknown";
  if (w.status !== "PROCESSING" || !w.provider) return w.status;
  let state: "success" | "failed" | "pending";
  let reason = "";
  try {
    if (w.provider === "paystack") {
      const t = await call<{ status: string; reason?: string }>("paystack", `/transfer/verify/${encodeURIComponent(w.reference)}`);
      state = t.status === "success" ? "success" : ["failed", "reversed"].includes(t.status) ? "failed" : "pending";
      reason = t.reason || t.status;
    } else {
      if (!w.providerTransferId) return "PROCESSING";
      const t = await call<{ status: string; complete_message?: string }>("flutterwave", `/v3/transfers/${encodeURIComponent(w.providerTransferId)}`);
      state = t.status === "SUCCESSFUL" ? "success" : t.status === "FAILED" ? "failed" : "pending";
      reason = t.complete_message || t.status;
    }
  } catch (e) {
    if (e instanceof GatewayRefused && /not found/i.test(e.message)) {
      // The gateway has no record of it, so it was never sent.
      await tx((d) => finishWithdrawal(d, id, "FAILED", "The bank transfer was never created"));
      return "FAILED";
    }
    return "PROCESSING";
  }
  if (state === "success") await tx((d) => finishWithdrawal(d, id, "COMPLETED"));
  else if (state === "failed") await tx((d) => finishWithdrawal(d, id, "FAILED", reason));
  return state === "success" ? "COMPLETED" : state === "failed" ? "FAILED" : "PROCESSING";
}

/** Called from the payment webhook for transfer events; the gateway is asked directly before anything is recorded. */
export async function settleTransferByReference(reference: string): Promise<void> {
  const w = await tx((d) => d.one<{ id: string }>("SELECT id FROM withdrawals WHERE reference = $1", [reference]));
  if (w) await checkWithdrawal(w.id);
}
