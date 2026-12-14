import { NextResponse } from "next/server";
import { marketOffResponse } from "@/lib/server/features";
import { verifyPassword } from "@/lib/auth";
import { db, newId } from "@/lib/db";
import { GatewayRefused, listBanks, payoutProvider, resolveAccount } from "@/lib/server/payouts";
import { requireUser, sameOrigin } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/**
 * Looks up the name on a bank account, and saves it as the vendor's payout account when `save` is set.
 * Saving needs the vendor's password, because whoever controls this account controls where money goes.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "Request blocked." }, { status: 403 });
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const off = await marketOffResponse();
  if (off) return off;
  const d = await db();
  if (!(await d.one("SELECT 1 AS ok FROM vendors WHERE user_id = $1 AND NOT is_demo", [user.id]))) {
    return NextResponse.json({ ok: false, error: "Only vendors can add a bank account." }, { status: 403 });
  }
  const provider = payoutProvider();
  if (!provider) return NextResponse.json({ ok: false, error: "Bank withdrawals are not switched on yet." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const bankCode = typeof body.bankCode === "string" ? body.bankCode.trim() : "";
  const accountNumber = typeof body.accountNumber === "string" ? body.accountNumber.trim() : "";
  if (!/^\d{10}$/.test(accountNumber)) return NextResponse.json({ ok: false, error: "Enter your 10-digit account number (NUBAN)." }, { status: 400 });
  let bank;
  try { bank = (await listBanks(provider)).find((b) => b.code === bankCode); } catch { bank = undefined; }
  if (!bank) return NextResponse.json({ ok: false, error: "Choose your bank from the list." }, { status: 400 });

  let accountName: string;
  try {
    accountName = await resolveAccount(provider, bankCode, accountNumber);
  } catch (e) {
    const refused = e instanceof GatewayRefused;
    return NextResponse.json({ ok: false, error: refused ? "We could not find that account. Check the bank and account number." : "The bank did not answer. Please try again." }, { status: refused ? 400 : 502 });
  }
  if (!body.save) return NextResponse.json({ ok: true, accountName, bankName: bank.name });

  const row = await d.one<{ passwordHash: string }>("SELECT password_hash FROM users WHERE id = $1", [user.id]);
  if (!row || typeof body.password !== "string" || !(await verifyPassword(body.password, row.passwordHash))) {
    return NextResponse.json({ ok: false, error: "Your password is incorrect." }, { status: 400 });
  }
  const pending = await d.one("SELECT 1 AS ok FROM withdrawals WHERE user_id = $1 AND status IN ('PENDING_APPROVAL', 'PROCESSING')", [user.id]);
  if (pending) return NextResponse.json({ ok: false, error: "You have a withdrawal in progress. Change your bank account after it finishes." }, { status: 400 });
  await d.run(
    `INSERT INTO bank_accounts (user_id, provider, bank_code, bank_name, account_number, account_name) VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (user_id) DO UPDATE SET provider = EXCLUDED.provider, bank_code = EXCLUDED.bank_code, bank_name = EXCLUDED.bank_name,
       account_number = EXCLUDED.account_number, account_name = EXCLUDED.account_name, updated_at = now()`,
    [user.id, provider, bankCode, bank.name, accountNumber, accountName]);
  await d.run("INSERT INTO notifications (id, user_id, type, title, message) VALUES ($1,$2,'SYSTEM',$3,$4)",
    [newId(), user.id, "Payout bank account changed", `Withdrawals will now go to ${accountName}, ${bank.name} (${"•".repeat(6)}${accountNumber.slice(-4)}). If this was not you, change your password and contact support.`]);
  return NextResponse.json({ ok: true, accountName, bankName: bank.name });
}
