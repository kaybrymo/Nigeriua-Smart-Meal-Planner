"use client";
import { CheckCircle2, CreditCard, Database, Gift, Percent, Sparkles, Store, XCircle } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/store";
import { Empty, PageHeader, Spinner, cx } from "@/components/ui";

type Ai = { configured: boolean; connected: boolean; latencyMs?: number; model: string };

export default function ConfigPage() {
  const { state, catalog, toast, act, busy } = useApp();
  const r = state.wallet.rewards;
  const [rw, setRw] = useState({ referrerReward: String(r.referrerRewardKobo / 100), friendReward: String(r.friendRewardKobo / 100), minTopup: String(r.minTopupKobo / 100) });
  const [fees, setFees] = useState({ commissionPercent: String(r.commissionBps / 100), feeSmall: String(r.feeSmallKobo / 100), feeMid: String(r.feeMidKobo / 100), feeLarge: String(r.feeLargeKobo / 100) });
  const earn = state.admin?.earnings;
  const market = state.features.market;
  const [ai, setAi] = useState<Ai | null>(null);
  const [testing, setTesting] = useState(false);
  if (state.user.role !== "admin") return <Empty title="Administrators only" body="Your account does not have access to this page." />;

  const test = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "STATUS" }) });
      const json = await res.json();
      if (json.ok) setAi(json); else toast(json.error || "Test failed.", "error");
    } catch { toast("You appear to be offline.", "error"); } finally { setTesting(false); }
  };

  return (
    <>
      <PageHeader eyebrow="Administration" title="System status" description="The services this app depends on. Keys are set as environment variables on the server and are never shown here." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="market-switch" className="flex items-center gap-2 text-lg font-semibold"><Store size={18} className="text-palm-600" /> Market and payments</h2>
              <p className="mt-1 text-sm text-ink-soft">Vendors, riders, the marketplace, orders, the wallet, card and bank payments, withdrawals, commission and referrals. While it is off, all of these are hidden from everyone and the server refuses them. Nothing is deleted: switch it back on and they return as they were.</p>
            </div>
            <button role="switch" aria-checked={market} aria-labelledby="market-switch" disabled={!!busy}
              onClick={() => act("setMarketEnabled", { enabled: !market }, { success: market ? "Market switched off." : "Market switched on." })}
              className={cx("relative mt-1 h-8 w-14 shrink-0 rounded-full transition disabled:opacity-60", market ? "bg-palm-600" : "bg-line")}>
              <span className={cx("absolute top-1 h-6 w-6 rounded-full bg-surface shadow transition-all", market ? "left-7" : "left-1")} />
            </button>
          </div>
          <p className={cx("mt-3 flex items-center gap-2 text-sm font-semibold", market ? "text-palm-700" : "text-ink-mute")}>{market ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{market ? "On: households can order from vendors." : "Off: the app is a meal planner only."}</p>
        </section>
        {market && <>
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><CreditCard size={18} className="text-palm-600" /> Payments</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(["paystack", "flutterwave"] as const).map((p) => {
              const on = state.wallet.providers.includes(p);
              return <li key={p} className="flex items-center gap-2">{on ? <CheckCircle2 size={16} className="text-palm-600" /> : <XCircle size={16} className="text-ink-mute" />}<span className="font-semibold">{p === "paystack" ? "Paystack" : "Flutterwave"}</span><span className="text-ink-mute">{on ? "switched on" : `not set up (add ${p === "paystack" ? "PAYSTACK_SECRET_KEY" : "FLUTTERWAVE_SECRET_KEY"})`}</span></li>;
            })}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-ink-mute">Set each gateway&apos;s webhook address to <span className="font-mono">/api/payments/webhook</span> on this site so wallets are credited even if a customer closes the page. Flutterwave also needs FLUTTERWAVE_WEBHOOK_HASH set to the secret hash you choose in its dashboard.</p>
        </section>
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Percent size={18} className="text-palm-600" /> Commission and transfer fees</h2>
          <p className="mt-1 text-sm text-ink-soft">Commission is kept from each completed sale before the vendor is paid. The transfer fee is taken from each vendor withdrawal to cover what the gateway charges you.</p>
          {earn && <p className="mt-3 rounded-2xl bg-lime-100 px-4 py-3 text-sm text-palm-800">Earned so far: <strong>₦{(earn.commissionKobo / 100).toLocaleString("en-NG")}</strong> commission and <strong>₦{(earn.feesKobo / 100).toLocaleString("en-NG")}</strong> transfer fees recovered. This money stays in your Paystack or Flutterwave balance.</p>}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {([["commissionPercent", "Commission on sales (%)"], ["feeSmall", "Fee up to ₦5,000 (₦)"], ["feeMid", "Fee ₦5,001–₦50,000 (₦)"], ["feeLarge", "Fee above ₦50,000 (₦)"]] as const).map(([k, label]) => (
              <label key={k} className="block"><span className="label">{label}</span><input className="input" inputMode="decimal" value={fees[k]} onChange={(e) => setFees({ ...fees, [k]: e.target.value.replace(/[^\d.]/g, "") })} /></label>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-mute">Defaults match Paystack&apos;s Nigerian transfer pricing (₦10, ₦25, ₦50). Flutterwave charges slightly more, so raise them if you pay out through Flutterwave. A new rate applies to orders completed and withdrawals requested after you save.</p>
          <button onClick={() => act("saveRewardSettings", { referrerReward: Number(rw.referrerReward), friendReward: Number(rw.friendReward), minTopup: Number(rw.minTopup), commissionPercent: Number(fees.commissionPercent), feeSmall: Number(fees.feeSmall), feeMid: Number(fees.feeMid), feeLarge: Number(fees.feeLarge) }, { success: "Commission and fees saved." })} disabled={!!busy} className="btn-primary mt-4">Save commission and fees</button>
        </section>
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Gift size={18} className="text-suya-600" /> Referral rewards</h2>
          <p className="mt-1 text-sm text-ink-soft">Rewards are paid from your own funds into users&apos; wallets, so set amounts you are happy to give away.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {([["referrerReward", "Inviter gets (₦)"], ["friendReward", "Friend gets (₦)"], ["minTopup", "First top-up of at least (₦)"]] as const).map(([k, label]) => (
              <label key={k} className="block"><span className="label">{label}</span><input className="input" inputMode="numeric" value={rw[k]} onChange={(e) => setRw({ ...rw, [k]: e.target.value.replace(/[^\d]/g, "") })} /></label>
            ))}
          </div>
          <button onClick={() => act("saveRewardSettings", { referrerReward: Number(rw.referrerReward), friendReward: Number(rw.friendReward), minTopup: Number(rw.minTopup) }, { success: "Referral rewards saved." })} disabled={!!busy} className="btn-primary mt-4">Save rewards</button>
        </section>
        </>}
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Database size={18} className="text-palm-600" /> Database (Neon Postgres)</h2>
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-palm-700"><CheckCircle2 size={16} /> Connected</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {[["Meals", catalog.meals.length], ["Soups", catalog.soups.length], ["Swallows", catalog.swallows.length], ["Proteins", catalog.proteins.length], ["Drinks", catalog.drinks.length], ["Users", state.admin?.stats.users ?? 0]].map(([k, v]) => <div key={k as string} className="rounded-xl bg-ivory p-3"><dt className="eyebrow">{k}</dt><dd className="display text-xl font-semibold">{v}</dd></div>)}
          </dl>
          <p className="mt-4 text-xs text-ink-mute">Accounts, households, plans, kitchens, shopping lists and orders are all stored here. Set with the DATABASE_URL environment variable.</p>
        </section>
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Sparkles size={18} className="text-suya-600" /> Gemini AI cooking assistant</h2>
          <p className="mt-3 text-sm text-ink-soft">The shared key that powers “Ask the chef” for everyone. Users can also connect their own key from their profile; without either, the app shows built-in cooking guidance.</p>
          <button onClick={test} disabled={testing} className="btn-outline mt-4">{testing && <Spinner />} Test connection</button>
          {ai && (
            <div className="mt-4 rounded-xl bg-ivory p-4 text-sm">
              {!ai.configured ? <p className="flex items-start gap-2 text-suya-700"><XCircle size={16} className="mt-0.5 shrink-0" /> No key is set. Add GEMINI_API_KEY to the project&apos;s environment variables and redeploy.</p>
                : ai.connected ? <p className="flex items-center gap-2 font-semibold text-palm-700"><CheckCircle2 size={16} /> Connected in {ai.latencyMs} ms</p>
                : <p className="flex items-start gap-2 text-danger"><XCircle size={16} className="mt-0.5 shrink-0" /> A key is set but Gemini did not answer. Check the key and the model name.</p>}
              <p className="mt-2 text-xs text-ink-mute">Model: {ai.model}</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
