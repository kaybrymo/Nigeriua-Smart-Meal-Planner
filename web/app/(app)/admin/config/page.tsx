"use client";
import { CheckCircle2, Database, Sparkles, Store, XCircle } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/store";
import { Empty, PageHeader, Spinner, cx } from "@/components/ui";

type Ai = { configured: boolean; connected: boolean; latencyMs?: number; model: string };

export default function ConfigPage() {
  const { state, catalog, toast, act, busy } = useApp();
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
              <h2 id="market-switch" className="flex items-center gap-2 text-lg font-semibold"><Store size={18} className="text-palm-600" /> Market</h2>
              <p className="mt-1 text-sm text-ink-soft">Vendors, riders, the marketplace and orders. Shoppers pay vendors directly; the app takes no payments. While it is off, all of these are hidden from everyone and the server refuses them. Nothing is deleted: switch it back on and they return as they were.</p>
            </div>
            <button role="switch" aria-checked={market} aria-labelledby="market-switch" disabled={!!busy}
              onClick={() => act("setMarketEnabled", { enabled: !market }, { success: market ? "Market switched off." : "Market switched on." })}
              className={cx("relative mt-1 h-8 w-14 shrink-0 rounded-full transition disabled:opacity-60", market ? "bg-palm-600" : "bg-line")}>
              <span className={cx("absolute top-1 h-6 w-6 rounded-full bg-surface shadow transition-all", market ? "left-7" : "left-1")} />
            </button>
          </div>
          <p className={cx("mt-3 flex items-center gap-2 text-sm font-semibold", market ? "text-palm-700" : "text-ink-mute")}>{market ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{market ? "On: households can order from vendors." : "Off: the app is a meal planner only."}</p>
        </section>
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
