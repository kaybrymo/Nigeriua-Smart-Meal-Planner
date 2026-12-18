"use client";
import { ArrowDownLeft, ArrowUpRight, Check, Copy, Gift, Plus, Share2, ShieldCheck, Users, Wallet as WalletIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useApp } from "@/components/store";
import { WithdrawCard } from "@/components/withdrawals";
import { cx, Field, Modal, Spinner, When } from "@/components/ui";

const money = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
const PRESETS = [1000, 2000, 5000, 10000, 20000];
const TYPE_LABEL: Record<string, string> = {
  TOPUP: "Top-up", ORDER_PAYMENT: "Order payment", ORDER_REFUND: "Refund", ORDER_PAYOUT: "Sale", REFERRAL_REWARD: "Referral reward", WELCOME_BONUS: "Welcome bonus", WITHDRAWAL: "Withdrawal to bank", WITHDRAWAL_REVERSAL: "Withdrawal returned",
};

function WalletScreen() {
  const { state, refresh, toast } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const w = state.wallet;
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("2000");
  const [starting, setStarting] = useState(false);
  const [provider, setProvider] = useState<string>(w.providers[0] ?? "paystack");
  const NAMES: Record<string, string> = { paystack: "Paystack", flutterwave: "Flutterwave" };
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState("");
  const handled = useRef(false);

  useEffect(() => { setLink(`${window.location.origin}/signup?ref=${w.referralCode}`); }, [w.referralCode]);

  // Coming back from Paystack: confirm the payment on the server, then tidy the address bar.
  useEffect(() => {
    const reference = params.get("reference") ?? params.get("trxref") ?? params.get("tx_ref");
    if (!reference || handled.current) return;
    handled.current = true;
    setChecking(true);
    (async () => {
      try {
        const res = await fetch(`/api/payments/verify?reference=${encodeURIComponent(reference)}`, { cache: "no-store" });
        const json = await res.json();
        if (json.ok && (json.result === "credited" || json.result === "already")) toast("Payment confirmed. Your wallet has been funded.");
        else if (json.ok && json.result === "pending") toast("Your payment is still being confirmed. Your balance will update shortly.");
        else toast(json.error || "That payment did not go through. You have not been charged by us.", "error");
      } catch { toast("We could not confirm the payment yet. Your balance will update once it is confirmed.", "error"); }
      await refresh();
      setChecking(false);
      router.replace("/wallet");
    })();
  }, [params, refresh, router, toast]);

  const n = Number(amount);
  const valid = Number.isFinite(n) && n >= 100 && n <= 500000;
  const topUp = async () => {
    setStarting(true);
    try {
      const res = await fetch("/api/payments/initialize", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ amount: n, provider }) });
      const json = await res.json();
      if (!json.ok) { toast(json.error || "We could not start the payment.", "error"); setStarting(false); return; }
      window.location.href = json.url;
    } catch { toast("You appear to be offline. Check your connection and try again.", "error"); setStarting(false); }
  };

  const shareText = `Join me on Smart Meal Planner for weekly Nigerian meal plans and market shopping. Sign up with my code ${w.referralCode}${w.rewards.friendRewardKobo ? ` and get ${money(w.rewards.friendRewardKobo)} in your wallet` : ""}: ${link}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { toast("Copy is not available here. Select the link and copy it by hand.", "error"); }
  };
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Smart Meal Planner", text: shareText }); } catch { /* cancelled */ } }
    else window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener");
  };
  const rewarded = w.referrals.filter((r) => r.status === "REWARDED");
  const earned = rewarded.reduce((s, r) => s + r.rewardKobo, 0);

  return (
    <>
      <header className="mb-5"><h1 className="text-[28px] font-bold leading-tight sm:text-[34px]">Wallet</h1><p className="text-sm text-ink-mute">Fund your wallet, pay vendors and earn rewards.</p></header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="glass-dark relative overflow-hidden rounded-[32px] p-6 text-white" aria-label="Wallet balance">
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm font-medium text-white/75"><WalletIcon size={16} /> Available balance</span>{checking && <span className="flex items-center gap-1.5 text-xs text-lime-300"><Spinner size={12} /> Confirming payment</span>}</div>
            <p className="mt-2 text-[40px] font-bold leading-none tracking-tight" aria-live="polite">{money(w.balanceKobo)}</p>
            <div className="mt-6 flex gap-2">
              <button onClick={() => setOpen(true)} className="btn-accent flex-1"><Plus size={16} /> Top up</button>
              <a href="/orders" className="btn flex-1 bg-white/15 text-white backdrop-blur hover:bg-white/25">Pay an order</a>
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs text-white/65"><ShieldCheck size={14} className="mt-0.5 shrink-0" /> Card and bank payments are handled by {w.providers.length ? w.providers.map((x) => NAMES[x]).join(" or ") : "Paystack or Flutterwave"}. We never see or store your card details.</p>
          </section>

          <WithdrawCard />

          <section className="card p-5" aria-label="Invite friends">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime-400 text-palm-900"><Gift size={20} /></span>
              <div><h2 className="text-lg font-bold">Invite friends, earn {money(w.rewards.referrerRewardKobo)}</h2>
                <p className="mt-0.5 text-sm text-ink-soft">You get {money(w.rewards.referrerRewardKobo)} and your friend gets {money(w.rewards.friendRewardKobo)} when they sign up with your code and fund their wallet with {money(w.rewards.minTopupKobo)} or more.</p></div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sand/70 p-3">
              <div className="min-w-0"><p className="eyebrow">Your code</p><p className="font-mono text-xl font-bold tracking-[0.18em]">{w.referralCode}</p></div>
              <button onClick={copy} className="btn-outline btn-sm shrink-0">{copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy link</>}</button>
            </div>
            <button onClick={share} className="btn-primary mt-3 w-full"><Share2 size={16} /> Share invite</button>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["Invited", w.referrals.length], ["Rewarded", rewarded.length], ["Earned", money(earned)]].map(([k, v]) => <div key={k as string} className="rounded-2xl bg-sand/60 px-2 py-3"><dd className="text-lg font-bold">{v}</dd><dt className="text-[11px] font-medium text-ink-mute">{k}</dt></div>)}
            </dl>
            {w.referrals.length > 0 && (
              <ul className="mt-4 space-y-2">
                {w.referrals.slice(0, 8).map((r, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-palm-100 text-palm-700"><Users size={14} /></span><span className="min-w-0 flex-1 truncate font-medium">{r.name}</span>
                    <span className={cx("badge", r.status === "REWARDED" ? "bg-lime-100 text-palm-800" : "bg-sand text-ink-mute")}>{r.status === "REWARDED" ? `+${money(r.rewardKobo)}` : "Joined, not funded yet"}</span></li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="min-w-0" aria-label="Wallet history">
          <h2 className="mb-3 text-lg font-bold">History</h2>
          {!w.transactions.length ? (
            <div className="card px-6 py-12 text-center"><span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-palm-100 text-palm-700"><WalletIcon size={22} /></span><p className="text-lg font-bold">No wallet activity yet</p><p className="mx-auto mt-1 max-w-sm text-sm text-ink-mute">Top up to pay vendors from your wallet. Top-ups, payments, refunds and rewards will be listed here.</p><button onClick={() => setOpen(true)} className="btn-primary mt-4">Top up wallet</button></div>
          ) : (
            <ul className="space-y-2">
              {w.transactions.map((t) => {
                const inflow = t.amountKobo > 0;
                return (
                  <li key={t.id} className="card flex items-center gap-3 p-3 pr-4">
                    <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full", inflow ? "bg-lime-100 text-palm-800" : "bg-sand text-ink-soft")}>{inflow ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</span>
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{TYPE_LABEL[t.type] ?? t.type}</p><p className="truncate text-xs text-ink-mute">{t.description} · <When iso={t.createdAt} /></p></div>
                    <div className="shrink-0 text-right"><p className={cx("text-sm font-bold", inflow ? "text-palm-700" : "text-ink")}>{inflow ? "+" : "−"}{money(Math.abs(t.amountKobo))}</p><p className="text-[11px] text-ink-mute">Balance {money(t.balanceAfterKobo)}</p></div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Top up wallet" subtitle="Pay by card, bank transfer or USSD."
        footer={<><button onClick={() => setOpen(false)} className="btn-ghost">Cancel</button><button onClick={topUp} disabled={starting || !valid || !w.providers.length} className="btn-primary">{starting ? <><Spinner /> Opening {NAMES[provider]}…</> : `Continue to pay ${valid ? money(n * 100) : ""}`}</button></>}>
        {!w.providers.length && <p role="alert" className="mb-4 rounded-2xl bg-suya-50 p-3 text-sm text-suya-700">Card and bank payments are not switched on yet. {state.user.role === "admin" ? "Add PAYSTACK_SECRET_KEY or FLUTTERWAVE_SECRET_KEY to the server's environment variables to enable them." : "Please check back soon."}</p>}
        <div className="flex flex-wrap gap-2">{PRESETS.map((p) => <button key={p} type="button" aria-pressed={n === p} onClick={() => setAmount(String(p))} className={cx("chip", n === p && "chip-on")}>₦{p.toLocaleString("en-NG")}</button>)}</div>
        <div className="mt-4"><Field label="Amount in naira" error={amount && !valid ? "Enter an amount between ₦100 and ₦500,000." : undefined}><input className="input text-lg font-semibold" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} /></Field></div>
        {w.providers.length > 1 && (
          <div className="mt-4"><p className="label">Pay with</p><div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment provider">{w.providers.map((x) => <button key={x} type="button" role="radio" aria-checked={provider === x} onClick={() => setProvider(x)} className={cx("rounded-2xl border px-3 py-3 text-sm font-semibold transition", provider === x ? "border-palm-600 bg-palm-50 text-palm-800" : "border-line bg-surface")}>{NAMES[x]}</button>)}</div></div>
        )}
        <p className="mt-4 text-xs leading-relaxed text-ink-mute">You will be taken to {NAMES[provider]} to pay. Your wallet is credited only after the payment is confirmed.</p>
      </Modal>
    </>
  );
}

export default function WalletPage() {
  return <Suspense fallback={null}><WalletScreen /></Suspense>;
}
