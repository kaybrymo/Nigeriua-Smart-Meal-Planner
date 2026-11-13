"use client";
import { Check, Plus, Printer, ShoppingBasket, Store, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/store";
import { cx, Empty, Field, Modal, PageHeader, Spinner } from "@/components/ui";
import { naira } from "@/lib/engine/shopping";
import type { ShoppingItem } from "@/lib/types";

const CATEGORIES = ["Staples, Tubers & Grains", "Proteins & Seafood", "Vegetables & Fresh Produce", "Spices, Seasonings & Oils", "Traditional Drinks & Beverages", "Household & Other"];

function PriceInput({ item }: { item: ShoppingItem }) {
  const { act } = useApp();
  const [v, setV] = useState(String(Math.round(item.price)));
  const commit = () => {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) { setV(String(Math.round(item.price))); return; }
    if (n !== item.price) void act("setShoppingPrice", { id: item.id, price: n });
  };
  return (
    <label className="no-print flex items-center rounded-lg border border-line bg-white pl-2 text-sm focus-within:border-palm-600 focus-within:ring-4 focus-within:ring-palm-100">
      <span className="text-ink-mute">₦</span>
      <input value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        inputMode="decimal" className="w-[72px] bg-transparent px-1.5 py-1.5 text-right font-semibold outline-none" aria-label={`Price of ${item.itemName}`} />
    </label>
  );
}

export default function ShoppingPage() {
  const { state, act, busy } = useApp();
  const [adding, setAdding] = useState(false);
  const [hideBought, setHideBought] = useState(false);
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], quantity: "", price: "" });

  const items = state.shopping;
  const bought = items.filter((i) => i.isPurchased);
  const total = items.reduce((s, i) => s + i.price, 0);
  const spent = bought.reduce((s, i) => s + i.price, 0);
  const pct = items.length ? Math.round((bought.length / items.length) * 100) : 0;
  const visible = hideBought ? items.filter((i) => !i.isPurchased) : items;
  const groups = [...new Set(visible.map((i) => i.category))].sort((a, b) => CATEGORIES.indexOf(a) - CATEGORIES.indexOf(b));

  const add = async () => {
    const r = await act("addShoppingItem", { ...form, price: form.price === "" ? undefined : Number(form.price) }, { success: "Added to your list." });
    if (r.ok) { setAdding(false); setForm({ name: "", category: CATEGORIES[0], quantity: "", price: "" }); }
  };

  return (
    <>
      <PageHeader eyebrow={state.plan?.title ?? "Shopping"} title="Shopping list" description="Built from this week's timetable. Prices are market estimates in naira; edit any price to match what you pay."
        actions={<>
          <button onClick={() => window.print()} className="btn-outline"><Printer size={16} /> Print</button>
          <Link href="/marketplace" className="btn-outline"><Store size={16} /> Compare vendors</Link>
          <button onClick={() => setAdding(true)} className="btn-primary"><Plus size={16} /> Add item</button>
        </>} />

      {!items.length ? (
        <Empty icon={<ShoppingBasket size={22} />} title="Nothing to buy yet" body="Your list fills in when you create a weekly plan. You can also add your own items." action={<button onClick={() => setAdding(true)} className="btn-primary">Add item</button>} />
      ) : (
        <>
          <div className="card mb-6 p-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><p className="eyebrow">Bought</p><p className="display text-3xl font-semibold">{bought.length}<span className="text-ink-mute"> / {items.length}</span></p></div>
              <div className="text-right"><p className="eyebrow">Estimated total</p><p className="display text-3xl font-semibold">{naira(total)}</p><p className="text-xs text-ink-mute">{naira(total - spent)} still to spend</p></div>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Shopping progress"><div className="h-full rounded-full bg-palm-600 transition-all" style={{ width: `${pct}%` }} /></div>
            <label className="no-print mt-4 flex items-center gap-2 text-sm text-ink-soft"><input type="checkbox" checked={hideBought} onChange={(e) => setHideBought(e.target.checked)} className="h-4 w-4 accent-palm-600" /> Hide items I have bought</label>
          </div>

          {!visible.length ? <p className="card p-8 text-center text-sm font-semibold text-palm-700"><Check className="mx-auto mb-2" /> Everything on your list is bought.</p> : (
            <div className="grid gap-5 lg:grid-cols-2">
              {groups.map((g) => {
                const list = visible.filter((i) => i.category === g);
                return (
                  <section key={g} className="card overflow-hidden">
                    <div className="flex items-center justify-between border-b border-line bg-ivory px-4 py-2.5">
                      <h2 className="!font-sans text-xs font-bold uppercase tracking-wider text-ink-mute">{g}</h2>
                      <span className="text-xs font-semibold text-ink-mute">{naira(list.reduce((s, i) => s + i.price, 0))}</span>
                    </div>
                    <ul className="divide-y divide-line">
                      {list.map((i) => (
                        <li key={i.id} className="flex items-center gap-3 px-4 py-2.5">
                          <input type="checkbox" checked={i.isPurchased} onChange={() => act("toggleShoppingItem", { id: i.id }, { optimistic: (st) => ({ ...st, shopping: st.shopping.map((x) => (x.id === i.id ? { ...x, isPurchased: !x.isPurchased } : x)) }) })} className="h-[18px] w-[18px] shrink-0 accent-palm-600" aria-label={`${i.itemName} bought`} />
                          <div className="min-w-0 flex-1">
                            <p className={cx("truncate text-sm font-semibold", i.isPurchased && "text-ink-mute line-through")}>{i.itemName}{i.isCustom && <span className="badge ml-2 bg-gold-100 text-gold-600">Added</span>}</p>
                            <p className="truncate text-xs text-ink-mute">{i.quantity}<span className="hidden print:inline"> · {naira(i.price)}</span></p>
                          </div>
                          <PriceInput key={`${i.id}-${i.price}`} item={i} />
                          <button onClick={() => act("deleteShoppingItem", { id: i.id }, { success: `${i.itemName} removed.` })} className="no-print rounded-lg p-2 text-ink-mute hover:bg-danger-soft hover:text-danger" aria-label={`Remove ${i.itemName}`}><Trash2 size={15} /></button>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add an item"
        footer={<><button onClick={() => setAdding(false)} className="btn-ghost">Cancel</button><button onClick={add} disabled={!!busy || !form.name.trim()} className="btn-primary">{busy === "addShoppingItem" && <Spinner />} Add to list</button></>}>
        <div className="space-y-4">
          <Field label="Item"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Detergent" maxLength={120} autoFocus /></Field>
          <Field label="Category"><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Quantity (optional)"><input className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="e.g. 2 packs" maxLength={60} /></Field>
            <Field label="Price in naira (optional)" hint="Leave empty for a market estimate."><input className="input" inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value.replace(/[^\d.]/g, "") })} /></Field>
          </div>
        </div>
      </Modal>
    </>
  );
}
