"use client";
import { Banknote, Building2, CheckCircle2, Clock, Landmark, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { Withdrawal } from "@/lib/types";
import { useApp } from "./store";
import { cx, Field, Modal, Spinner, When } from "./ui";

const money = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
export const WD_STATUS: Record<string, { label: string; cls: string; icon: typeof Clock }> = {
  PENDING_APPROVAL: { label: "Waiting for approval", cls: "bg-gold-100 text-gold-600", icon: Clock },
  PROCESSING: { label: "Sending to bank", cls: "bg-sky-100 text-sky-700", icon: Clock },
  COMPLETED: { label: "Sent", cls: "bg-lime-100 text-palm-800", icon: CheckCircle2 },
  FAILED: { label: "Failed, refunded", cls: "bg-danger-soft text-danger", icon: XCircle },
  REJECTED: { label: "Declined, refunded", cls: "bg-sand text-ink-soft", icon: XCircle },
};

function BankAccountForm({ onDone }: { onDone: () => void }) {
  const { refresh, toast } = useApp();
  const [banks, setBanks] = useState<{ code: string; name: string }[] | null>(null);
  const [bankCode, setBankCode] = useState("");
  const [acct, setAcct] = useState("");
  const [name, setName] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"lookup" | "save" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/payouts/banks").then((r) => r.json()).then((j) => (j.ok ? setBanks(j.banks) : setError(j.error))).catch(() => setError("We could not load the list of banks."));
  }, []);
  useEffect(() => { setName(null); setError(""); }, [bankCode, acct]);

  const post = async (save: boolean) => {
    setBusy(save ? "save" : "lookup"); setError("");
    try {
      const res = await fetch("/api/payouts/account", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bankCode, accountNumber: acct, save, password }) });
      const j = await res.json();
      if (!j.ok) { setError(j.error); return; }
      setName(j.accountName);
      if (save) { toast("Bank account saved."); await refresh(); onDone(); }
    } catch { setError("You appear to be offline."); } finally { setBusy(null); }
  };
  // Look the name up as soon as a full account number is entered.
  useEffect(() => { if (bankCode && /^\d{10}$/.test(acct)) void post(false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [bankCode, acct]);

  return (
    <div className="space-y-4">
      <Field label="Bank">
        <select className="input" value={bankCode} onChange={(e) => setBankCode(e.target.value)} disabled={!banks}>
          <option value="">{banks ? "Choose your bank" : "Loading banks…"}</option>
          {banks?.map((b) => <option key={`${b.code}-${b.name}`} value={b.code}>{b.name}</option>)}
        </select>
      </Field>
      <Field label="Account number" hint="Your 10-digit NUBAN account number.">
        <input className="input font-mono tracking-wider" inputMode="numeric" maxLength={10} value={acct} onChange={(e) => setAcct(e.target.value.replace(/\D/g, ""))} placeholder="0123456789" />
      </Field>
      <div aria-live="polite">
        {busy === "lookup" && <p className="flex items-center gap-2 text-sm text-ink-mute"><Spinner size={14} /> Checking with the bank…</p>}
        {name && <p className="flex items-center gap-2 rounded-2xl bg-lime-100 px-4 py-3 text-sm font-semibold text-palm-800"><CheckCircle2 size={16} /> {name}</p>}
      </div>
      {name && (
        <Field label="Your password" hint="Needed because this account will receive your money.">
          <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
      )}
      {error && <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>}
      <button onClick={() => post(true)} disabled={!name || !password || !!busy} className="btn-primary w-full">{busy === "save" && <Spinner />} Save bank account</button>
    </div>
  );
}

export function WithdrawCard() {
  const { state, act, busy } = useApp();
  const p = state.wallet.payout;
  const [editing, setEditing] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [amount, setAmount] = useState("");
  if (!p) return null;
  const n = Number(amount);
  const kobo = Math.round(n * 100);
  const valid = Number.isFinite(n) && kobo >= 1_000_00 && kobo <= Math.min(p.withdrawableKobo, 1_000_000_00);
  const r = state.wallet.rewards;
  const fee = kobo <= 5_000_00 ? r.feeSmallKobo : kobo <= 50_000_00 ? r.feeMidKobo : r.feeLargeKobo;

  return (
    <section className="card p-5" aria-label="Withdraw to bank">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-palm-600 text-lime-300"><Landmark size={20} /></span>
        <div className="min-w-0 flex-1"><h2 className="text-lg font-bold">Withdraw to bank</h2><p className="text-sm text-ink-soft">Available from your sales: <strong className="text-ink">{money(p.withdrawableKobo)}</strong></p></div>
      </div>
      {!p.provider ? (
        <p className="mt-4 rounded-2xl bg-suya-50 p-3 text-sm text-suya-700">Bank withdrawals are not switched on yet. Please check back soon.</p>
      ) : p.bank ? (
        <>
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-sand/60 p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface/80 text-ink-soft"><Building2 size={18} /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{p.bank.accountName}</p><p className="truncate text-xs text-ink-mute">{p.bank.bankName} · ••••••{p.bank.accountNumber.slice(-4)}</p></div>
            <button onClick={() => setEditing(true)} className="btn-ghost btn-sm shrink-0">Change</button>
          </div>
          <button onClick={() => { setAmount(String(Math.floor(p.withdrawableKobo / 100))); setWithdrawing(true); }} disabled={p.withdrawableKobo < 1_000_00} className="btn-primary mt-3 w-full"><Banknote size={16} /> Withdraw</button>
          {p.withdrawableKobo < 1_000_00 && <p className="mt-2 text-xs text-ink-mute">You can withdraw once you have at least ₦1,000 from completed sales.</p>}
        </>
      ) : (
        <button onClick={() => setEditing(true)} className="btn-primary mt-4 w-full"><Building2 size={16} /> Add bank account</button>
      )}

      {p.withdrawals.length > 0 && (
        <ul className="mt-4 space-y-2">
          {p.withdrawals.slice(0, 6).map((w) => {
            const s = WD_STATUS[w.status] ?? WD_STATUS.PROCESSING;
            return (
              <li key={w.id} className="flex items-center gap-3 rounded-2xl bg-surface/50 p-2.5 text-sm">
                <s.icon size={16} className="shrink-0 text-ink-mute" />
                <div className="min-w-0 flex-1"><p className="font-semibold">{money(w.amountKobo - w.feeKobo)}{w.feeKobo > 0 && <span className="ml-1 text-xs font-normal text-ink-mute">after {money(w.feeKobo)} fee</span>}</p><p className="truncate text-xs text-ink-mute"><When iso={w.createdAt} />{w.failureReason ? ` · ${w.failureReason}` : ""}</p></div>
                <span className={cx("badge shrink-0", s.cls)}>{s.label}</span>
                {w.status === "PENDING_APPROVAL" && <button onClick={() => act("cancelWithdrawal", { id: w.id }, { success: "Withdrawal cancelled. The money is back in your wallet." })} disabled={!!busy} className="btn-ghost btn-sm shrink-0">Cancel</button>}
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={editing} onClose={() => setEditing(false)} title={p.bank ? "Change bank account" : "Add bank account"} subtitle="Withdrawals are paid into this account.">
        <BankAccountForm onDone={() => setEditing(false)} />
      </Modal>
      <Modal open={withdrawing} onClose={() => setWithdrawing(false)} title="Withdraw to bank" subtitle={p.bank ? `${p.bank.accountName} · ${p.bank.bankName}` : undefined}
        footer={<><button onClick={() => setWithdrawing(false)} className="btn-ghost">Cancel</button><button onClick={async () => { const r = await act("requestWithdrawal", { amount: n }, { success: "Withdrawal requested. You will be told when it is sent." }); if (r.ok) setWithdrawing(false); }} disabled={!valid || !!busy} className="btn-primary">{busy === "requestWithdrawal" && <Spinner />} Withdraw {valid ? money(kobo) : ""}</button></>}>
        <Field label="Amount in naira" hint={`Between ₦1,000 and ${money(Math.min(p.withdrawableKobo, 1_000_000_00))}.`} error={amount && !valid ? "Enter an amount within the range shown." : undefined}>
          <input className="input text-lg font-semibold" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} />
        </Field>
        {valid && (
          <dl className="mt-4 space-y-1.5 rounded-2xl bg-sand/60 p-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-soft">From your wallet</dt><dd className="font-semibold">{money(kobo)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Bank transfer fee</dt><dd className="font-semibold">−{money(fee)}</dd></div>
            <div className="flex justify-between border-t border-ink/10 pt-1.5"><dt className="font-semibold">You receive</dt><dd className="text-base font-bold text-palm-700">{money(kobo - fee)}</dd></div>
          </dl>
        )}
        <p className="mt-4 text-xs leading-relaxed text-ink-mute">Transfer fee: {money(r.feeSmallKobo)} up to ₦5,000, {money(r.feeMidKobo)} up to ₦50,000, {money(r.feeLargeKobo)} above. The amount leaves your wallet now and is sent after a quick check by our team, usually within one working day. If it cannot be sent, the money comes straight back to your wallet.</p>
      </Modal>
    </section>
  );
}

/** Administrator list of withdrawals with approve, decline and status check. */
export function AdminWithdrawals({ items }: { items: Withdrawal[] }) {
  const { act, refresh, toast, busy } = useApp();
  const [working, setWorking] = useState<string | null>(null);
  const [decline, setDecline] = useState<Withdrawal | null>(null);
  const [approve, setApprove] = useState<Withdrawal | null>(null);
  const [reason, setReason] = useState("");
  const call = async (id: string, action: "approve" | "check") => {
    setWorking(id);
    try {
      const res = await fetch("/api/payouts/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, action }) });
      const j = await res.json();
      if (!j.ok) toast(j.error || "That did not work.", "error");
      else toast(action === "approve" ? j.message : `Status: ${WD_STATUS[j.status]?.label ?? j.status}`, j.status === "FAILED" ? "error" : "ok");
      await refresh();
    } catch { toast("You appear to be offline.", "error"); } finally { setWorking(null); }
  };
  if (!items.length) return <p className="card p-8 text-center text-sm text-ink-mute">No withdrawal requests yet.</p>;
  return (
    <>
      <ul className="space-y-2.5">
        {items.map((w) => {
          const s = WD_STATUS[w.status] ?? WD_STATUS.PROCESSING;
          return (
            <li key={w.id} className="card flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold">{money(w.amountKobo - w.feeKobo)} <span className="ml-1 text-sm font-medium text-ink-mute">to {w.accountName}{w.feeKobo > 0 && ` · ${money(w.feeKobo)} fee kept`}</span></p>
                <p className="truncate text-xs text-ink-mute">{w.vendorName} · {w.userEmail} · {w.bankName} {w.accountNumber} · <When iso={w.createdAt} /></p>
                {w.failureReason && <p className="mt-1 text-xs text-danger">{w.failureReason}</p>}
              </div>
              <span className={cx("badge", s.cls)}>{s.label}</span>
              {w.status === "PENDING_APPROVAL" && <>
                <button onClick={() => { setReason(""); setDecline(w); }} disabled={!!working || !!busy} className="btn-danger btn-sm">Decline</button>
                <button onClick={() => setApprove(w)} disabled={!!working} className="btn-primary btn-sm">{working === w.id && <Spinner size={13} />} Approve & send</button>
              </>}
              {w.status === "PROCESSING" && <button onClick={() => call(w.id, "check")} disabled={!!working} className="btn-outline btn-sm">{working === w.id && <Spinner size={13} />} Check status</button>}
            </li>
          );
        })}
      </ul>
      <Modal open={!!approve} onClose={() => setApprove(null)} title="Send this withdrawal?" footer={<><button onClick={() => setApprove(null)} className="btn-ghost">Cancel</button><button onClick={() => { const w = approve!; setApprove(null); void call(w.id, "approve"); }} className="btn-primary">Send {approve ? money(approve.amountKobo - approve.feeKobo) : ""}</button></>}>
        {approve && <p className="text-sm leading-relaxed text-ink-soft">{money(approve.amountKobo - approve.feeKobo)} will be sent from your payment gateway balance to <strong className="text-ink">{approve.accountName}</strong>, {approve.bankName} {approve.accountNumber}. This cannot be undone once the bank accepts it.</p>}
      </Modal>
      <Modal open={!!decline} onClose={() => setDecline(null)} title="Decline this withdrawal?" footer={<><button onClick={() => setDecline(null)} className="btn-ghost">Cancel</button><button onClick={async () => { const w = decline!; setDecline(null); await act("rejectWithdrawal", { id: w.id, reason }, { success: "Declined. The money is back in the vendor's wallet." }); }} className="btn-danger">Decline</button></>}>
        <Field label="Reason shown to the vendor (optional)"><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} /></Field>
      </Modal>
    </>
  );
}
