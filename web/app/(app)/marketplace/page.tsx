"use client";
import { BadgeCheck, Check, MapPin, RefreshCw, ShoppingBasket, Store, Truck, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/components/store";
import { cx, Empty, Field, Modal, PageHeader, Spinner } from "@/components/ui";
import { naira } from "@/lib/engine/shopping";
import { NIGERIAN_STATES, type VendorMatch } from "@/lib/types";

export default function MarketplacePage() {
  const { state, act, busy } = useApp();
  const h = state.household;
  const [region, setRegion] = useState(h?.state ?? "Lagos");
  const [matches, setMatches] = useState<VendorMatch[] | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [ordering, setOrdering] = useState<VendorMatch | null>(null);
  const [form, setForm] = useState({ fulfillmentType: "PICKUP", deliveryAddress: "", customerPhone: h?.phone ?? "", notes: "" });
  const [sent, setSent] = useState(false);
  const outstanding = state.shopping.filter((i) => !i.isPurchased).length;

  const load = useCallback(async (st: string) => {
    const r = await act<VendorMatch[]>("matchVendors", { state: st });
    if (r.ok) setMatches(r.data ?? []);
  }, [act]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load(region); }, [region]);

  const start = (m: VendorMatch) => {
    setForm({ fulfillmentType: m.vendor.pickupAvailable ? "PICKUP" : "DISPATCH", deliveryAddress: "", customerPhone: h?.phone ?? "", notes: "" });
    setSent(false); setOrdering(m);
  };
  const submit = async () => {
    const r = await act("submitOrder", { vendorId: ordering!.vendor.id, ...form });
    if (r.ok) { setSent(true); void load(region); }
  };

  return (
    <>
      <PageHeader eyebrow="Market" title="Vendor marketplace" description="Compare foodstuff vendors against the items still on your shopping list, then send your list to one of them."
        actions={<>
          <select className="input w-auto" value={region} onChange={(e) => setRegion(e.target.value)} aria-label="State"><option value="All">All states</option>{NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select>
          <button onClick={() => load(region)} disabled={!!busy} className="btn-outline">{busy === "matchVendors" ? <Spinner /> : <RefreshCw size={16} />} Refresh</button>
        </>} />

      {!outstanding ? (
        <Empty icon={<ShoppingBasket size={22} />} title="Nothing left to buy" body="Vendors are matched against unbought items on your shopping list." action={<Link href="/shopping" className="btn-primary">Open shopping list</Link>} />
      ) : matches === null ? (
        <p className="card flex items-center justify-center gap-2 p-10 text-sm text-ink-mute"><Spinner /> Matching vendors to your {outstanding} items…</p>
      ) : !matches.length ? (
        <Empty icon={<Store size={22} />} title="No vendors found" body="No active vendor is listed for this state yet. Try “All states”." />
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-ink-mute">{matches.length} vendor{matches.length === 1 ? "" : "s"} · matched against {outstanding} unbought item{outstanding === 1 ? "" : "s"}. Vendor prices are per market unit (bag, basket, kg), not per portion.</p>
          {matches.map((m) => {
            const v = m.vendor;
            const isOpen = expanded === v.id;
            return (
              <article key={v.id} className={cx("card p-5", m.isLowestCompletePrice && "border-palm-400 ring-1 ring-palm-200")}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold">{v.businessName}</h2>
                      {v.isVerified && <BadgeCheck size={17} className="text-palm-600" aria-label="Verified vendor" />}
                      {v.isDemo && <span className="badge bg-sand text-ink-mute">Demo</span>}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-mute"><span className="flex items-center gap-1"><MapPin size={12} /> {v.marketHub || v.address}, {v.city} · {m.distanceKm} km</span><span>{[v.pickupAvailable && "Pickup", v.dispatchAvailable && "Dispatch"].filter(Boolean).join(" · ")}</span></p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {m.isLowestCompletePrice && <span className="badge bg-palm-600 text-white">Best complete price</span>}
                      {m.isCompleteMatch ? <span className="badge bg-palm-100 text-palm-700">Has everything</span> : <span className="badge bg-suya-100 text-suya-700">Partial · {m.matchedItems.length} of {m.matchedItems.length + m.missingItems.length}</span>}
                      {m.isLowestPartialPrice && <span className="badge bg-gold-100 text-gold-600">Lowest partial price</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="eyebrow">{m.isCompleteMatch ? "Full list" : "Available items"}</p>
                    <p className="display text-2xl font-semibold">{naira(m.totalEstimatedPrice)}</p>
                    <p className="text-xs text-ink-mute">{m.matchPercentage}% of your list</p>
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand"><div className={cx("h-full rounded-full", m.isCompleteMatch ? "bg-palm-600" : "bg-suya-500")} style={{ width: `${m.matchPercentage}%` }} /></div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <button onClick={() => setExpanded(isOpen ? null : v.id)} aria-expanded={isOpen} className="text-xs font-semibold text-palm-600 hover:underline">{isOpen ? "Hide items" : "See matched and missing items"}</button>
                  <button onClick={() => start(m)} disabled={!m.matchedItems.length} className="btn-primary btn-sm"><Truck size={14} /> Send my list</button>
                </div>
                {isOpen && (
                  <div className="anim-pop mt-4 grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
                    <div><p className="mb-2 font-bold text-palm-700">In stock ({m.matchedItems.length})</p><ul className="space-y-1.5">{m.matchedItems.map((x) => <li key={x.shoppingItem.id} className="flex justify-between gap-3"><span className="flex min-w-0 items-center gap-1.5"><Check size={13} className="shrink-0 text-palm-600" /><span className="truncate">{x.shoppingItem.itemName}</span></span><span className="shrink-0 text-ink-mute">{naira(x.calculatedPrice)}/{x.inventoryItem.unit}</span></li>)}</ul></div>
                    <div><p className="mb-2 font-bold text-suya-700">Not available ({m.missingItems.length})</p>{m.missingItems.length ? <ul className="space-y-1.5">{m.missingItems.map((x) => <li key={x.id} className="flex items-center gap-1.5 text-ink-soft"><X size={13} className="shrink-0 text-suya-600" /><span className="truncate">{x.itemName}</span></li>)}</ul> : <p className="text-ink-mute">Nothing missing.</p>}</div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal open={!!ordering} onClose={() => setOrdering(null)} title={sent ? "Request sent" : "Send your list"} subtitle={ordering?.vendor.businessName}
        footer={sent ? <><button onClick={() => setOrdering(null)} className="btn-ghost">Close</button><Link href="/orders" className="btn-primary">Track order</Link></> : <><button onClick={() => setOrdering(null)} className="btn-ghost">Cancel</button><button onClick={submit} disabled={!!busy || !form.customerPhone.trim() || (form.fulfillmentType === "DISPATCH" && !form.deliveryAddress.trim())} className="btn-primary">{busy === "submitOrder" && <Spinner />} Send request · {ordering ? naira(ordering.totalEstimatedPrice) : ""}</button></>}>
        {ordering && (sent ? (
          <div className="py-4 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-palm-100 text-palm-700"><Check size={26} /></span><p className="mt-3 text-sm leading-relaxed text-ink-soft">{ordering.vendor.businessName} has your list of {ordering.matchedItems.length} items. You will get a notification when they accept it.{ordering.vendor.isDemo && " This is a demo vendor, so an administrator has to accept the order on its behalf."}</p></div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl bg-ivory p-3.5 text-sm"><p className="font-semibold">{ordering.matchedItems.length} items · {naira(ordering.totalEstimatedPrice)}</p>{ordering.missingItems.length > 0 && <p className="mt-1 text-xs text-suya-700">{ordering.missingItems.length} item{ordering.missingItems.length === 1 ? " is" : "s are"} not available here and will stay on your list.</p>}</div>
            <div><p className="label">How do you want it?</p><div className="grid grid-cols-2 gap-2">{[["PICKUP", "Pickup", ordering.vendor.pickupAvailable], ["DISPATCH", "Dispatch rider", ordering.vendor.dispatchAvailable]].map(([k, label, ok]) => <button key={k as string} type="button" disabled={!ok} aria-pressed={form.fulfillmentType === k} onClick={() => setForm({ ...form, fulfillmentType: k as string })} className={cx("rounded-xl border px-3 py-3 text-sm font-semibold transition", form.fulfillmentType === k ? "border-palm-600 bg-palm-50 text-palm-800" : "border-line bg-surface", !ok && "cursor-not-allowed opacity-45")}>{label as string}{!ok && <span className="block text-[11px] font-normal">Not offered</span>}</button>)}</div></div>
            {form.fulfillmentType === "DISPATCH" ? <Field label="Delivery address"><input className="input" value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} maxLength={300} placeholder="House number, street, area" /></Field> : <p className="rounded-xl border border-line p-3 text-sm text-ink-soft"><MapPin size={14} className="mr-1 inline" /> Collect at {ordering.vendor.address}, {ordering.vendor.city}</p>}
            <Field label="Your phone number"><input className="input" type="tel" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} maxLength={30} placeholder="0803 000 0000" /></Field>
            <Field label="Note to vendor (optional)"><textarea className="input min-h-20" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={500} /></Field>
          </div>
        ))}
      </Modal>
    </>
  );
}
