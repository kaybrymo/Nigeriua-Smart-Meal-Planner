"use client";
import { Check, MoreHorizontal, Plus, Printer, Search, ShoppingBasket, Store, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PrintableShoppingList } from "@/components/print-shopping";
import { useApp } from "@/components/store";
import { cx, Empty, Field, Modal, Spinner } from "@/components/ui";
import { naira } from "@/lib/engine/shopping";
import type { ShoppingItem } from "@/lib/types";

const CATEGORIES = ["Staples, Tubers & Grains", "Proteins & Seafood", "Vegetables & Fresh Produce", "Spices, Seasonings & Oils", "Traditional Drinks & Beverages", "Household & Other"];
const SHORT: Record<string, string> = {
  "Staples, Tubers & Grains": "Staples", "Proteins & Seafood": "Proteins", "Vegetables & Fresh Produce": "Vegetables",
  "Spices, Seasonings & Oils": "Spices & oils", "Traditional Drinks & Beverages": "Drinks", "Household & Other": "Other",
};

function PriceInput({ item }: { item: ShoppingItem }) {
  const { act } = useApp();
  const [v, setV] = useState(String(Math.round(item.price)));
  const commit = () => {
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0) { setV(String(Math.round(item.price))); return; }
    if (n !== item.price) void act("setShoppingPrice", { id: item.id, price: n });
  };
  return (
    <label className="no-print flex shrink-0 items-center rounded-full bg-sand pl-3 text-sm focus-within:ring-2 focus-within:ring-palm-600">
      <span className="text-ink-mute">₦</span>
      <input value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        inputMode="decimal" className="w-[68px] bg-transparent px-1.5 py-1.5 text-right font-semibold outline-none" aria-label={`Price of ${item.itemName}`} />
    </label>
  );
}

export default function ShoppingPage() {
  const { state, act, busy } = useApp();
  const [adding, setAdding] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [hideBought, setHideBought] = useState(false);
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], quantity: "", price: "" });

  const items = state.shopping;
  const bought = items.filter((i) => i.isPurchased);
  const total = items.reduce((s, i) => s + i.price, 0);
  const spent = bought.reduce((s, i) => s + i.price, 0);
  const pct = items.length ? bought.length / items.length : 0;
  const cats = CATEGORIES.filter((c) => items.some((i) => i.category === c)).concat([...new Set(items.map((i) => i.category))].filter((c) => !CATEGORIES.includes(c)));
  const visible = items.filter((i) => (cat === "All" || i.category === cat) && (!hideBought || !i.isPurchased) && (!q || i.itemName.toLowerCase().includes(q.toLowerCase())));
  const groups = cats.filter((c) => visible.some((i) => i.category === c));
  const r = 46, c = 2 * Math.PI * r;

  const add = async () => {
    const res = await act("addShoppingItem", { ...form, price: form.price === "" ? undefined : Number(form.price) }, { success: "Added to your list." });
    if (res.ok) { setAdding(false); setForm({ name: "", category: CATEGORIES[0], quantity: "", price: "" }); }
  };
  const toggle = (i: ShoppingItem) => act("toggleShoppingItem", { id: i.id }, { optimistic: (st) => ({ ...st, shopping: st.shopping.map((x) => (x.id === i.id ? { ...x, isPurchased: !x.isPurchased } : x)) }) });

  return (
    <>
      <PrintableShoppingList items={state.shopping} household={state.household?.name} week={state.plan?.title} />
      <div className="print:hidden">
      <header className="no-print mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0"><h1 className="truncate text-[22px] font-bold leading-tight sm:text-[28px]">Shopping list</h1><p className="text-xs font-medium text-ink-mute">{state.plan?.title ?? "This week"}</p></div>
        <div className="relative flex shrink-0 items-center gap-2">
          <button onClick={() => setAdding(true)} className="btn-primary"><Plus size={16} /> <span className="hidden sm:inline">Add item</span><span className="sm:hidden">Add</span></button>
          <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu" aria-label="More actions" className="grid h-11 w-11 place-items-center rounded-full glass shadow-card"><MoreHorizontal size={18} /></button>
          {menu && (
            <>
              <button className="fixed inset-0 z-10 cursor-default" aria-hidden tabIndex={-1} onClick={() => setMenu(false)} />
              <div role="menu" className="anim-pop absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-2xl glass-strong p-1.5 shadow-pop">
                <button role="menuitem" onClick={() => { setMenu(false); setHideBought((h) => !h); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-sand"><Check size={15} className="text-ink-mute" /> {hideBought ? "Show bought items" : "Hide bought items"}</button>
                <button role="menuitem" onClick={() => { setMenu(false); window.print(); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-sand"><Printer size={15} className="text-ink-mute" /> Print what&apos;s left to buy</button>
              </div>
            </>
          )}
        </div>
      </header>

      {!items.length ? (
        <Empty icon={<ShoppingBasket size={22} />} title="Nothing to buy yet" body="Your list fills in when you create a weekly plan. You can also add your own items." action={<button onClick={() => setAdding(true)} className="btn-primary">Add item</button>} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <section className="adire rounded-[28px] p-5 text-white" aria-label="Shopping progress">
              <div className="flex items-center gap-5">
                <div className="relative h-[112px] w-[112px] shrink-0" role="img" aria-label={`${bought.length} of ${items.length} items bought`}>
                  <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
                    <circle cx="56" cy="56" r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="10" />
                    <circle cx="56" cy="56" r={r} fill="none" stroke="var(--color-lime-400)" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} className="transition-[stroke-dashoffset] duration-500" />
                  </svg>
                  <div className="absolute inset-0 grid place-content-center text-center"><span className="text-[26px] font-bold leading-none">{bought.length}</span><span className="mt-1 text-[11px] font-medium text-white/65">of {items.length} bought</span></div>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white/65">Estimated total</p>
                  <p className="text-[26px] font-bold leading-tight">{naira(total)}</p>
                  <p className="mt-1 text-xs font-medium text-lime-300">{naira(total - spent)} still to spend</p>
                </div>
              </div>
            </section>
            {state.features.market && <Link href="/marketplace" className="no-print group flex items-center justify-between gap-3 rounded-[28px] bg-lime-400 p-5 text-palm-900 transition hover:bg-lime-300">
              <span><span className="block text-[15px] font-bold">Compare market vendors</span><span className="block text-xs font-medium text-palm-800/80">See who has your whole list and what it costs</span></span>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-palm-700 text-lime-300"><Store size={18} /></span>
            </Link>}
            <p className="no-print px-1 text-xs text-ink-mute">Prices are market estimates in naira. Tap any price to set what you actually pay.</p>
          </aside>

          <section className="min-w-0">
            <div className="no-print relative mb-3">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-mute" />
              <input className="input pl-11" placeholder="Search your list" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search your list" />
            </div>
            <div className="no-print no-scrollbar mb-4 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Category">
              {["All", ...cats].map((x) => <button key={x} role="tab" aria-selected={cat === x} onClick={() => setCat(x)} className={cx("chip shrink-0", cat === x && "chip-on")}>{SHORT[x] ?? x}</button>)}
            </div>

            {!visible.length ? (
              <p className="card p-8 text-center text-sm text-ink-mute">{q ? `Nothing on your list matches “${q}”.` : "Everything here is bought."}</p>
            ) : (
              <div className="space-y-6">
                {groups.map((g) => {
                  const list = visible.filter((i) => i.category === g);
                  return (
                    <div key={g}>
                      <div className="mb-2 flex items-baseline justify-between px-1"><h2 className="text-sm font-bold">{g}</h2><span className="text-xs font-semibold text-ink-mute">{naira(list.reduce((s, i) => s + i.price, 0))}</span></div>
                      <ul className="space-y-2">
                        {list.map((i) => (
                          <li key={i.id} className={cx("card flex items-center gap-3 py-2 pl-3 pr-2", i.isPurchased && "bg-palm-50")}>
                            <button onClick={() => toggle(i)} role="checkbox" aria-checked={i.isPurchased} aria-label={`${i.itemName} bought`}
                              className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition", i.isPurchased ? "border-palm-600 bg-palm-600 text-white" : "border-line bg-white hover:border-palm-400")}>{i.isPurchased && <Check size={14} strokeWidth={3} />}</button>
                            <div className="min-w-0 flex-1">
                              <p className={cx("truncate text-sm font-semibold", i.isPurchased && "text-ink-mute line-through")}>{i.itemName}</p>
                              <p className="truncate text-xs text-ink-mute">{i.quantity}{i.isCustom && " · added by you"}<span className="hidden print:inline"> · {naira(i.price)}</span></p>
                            </div>
                            <PriceInput key={`${i.id}-${i.price}`} item={i} />
                            <button onClick={() => act("deleteShoppingItem", { id: i.id }, { success: `${i.itemName} removed.` })} className="no-print grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-mute hover:bg-danger-soft hover:text-danger" aria-label={`Remove ${i.itemName}`}><Trash2 size={15} /></button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add an item"
        footer={<><button onClick={() => setAdding(false)} className="btn-ghost">Cancel</button><button onClick={add} disabled={!!busy || !form.name.trim()} className="btn-primary">{busy === "addShoppingItem" && <Spinner />} Add to list</button></>}>
        <div className="space-y-4">
          <Field label="Item"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Detergent" maxLength={120} autoFocus /></Field>
          <Field label="Category"><select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((x) => <option key={x}>{x}</option>)}</select></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Quantity (optional)"><input className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="e.g. 2 packs" maxLength={60} /></Field>
            <Field label="Price in naira (optional)" hint="Leave empty for a market estimate."><input className="input" inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value.replace(/[^\d.]/g, "") })} /></Field>
          </div>
        </div>
      </Modal>
      </div>
    </>
  );
}
