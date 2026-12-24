"use client";
import { Check, MoreHorizontal, Plus, Printer, Search, ShoppingBasket, Sparkles, Store, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AmountStepper } from "@/components/amount-stepper";
import { PrintableShoppingList } from "@/components/print-shopping";
import { ListAdder, QuickChips } from "@/components/quick-add";
import { useApp } from "@/components/store";
import { cx, Empty, Modal } from "@/components/ui";
import { categorizeIngredient, naira } from "@/lib/engine/shopping";
import { findFood, planFill, type ParsedItem } from "@/lib/foodstuff";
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
    // One box: the ring is drawn on the label, so the input itself has no border, background or outline of its own.
    <label className="no-print flex h-9 shrink-0 cursor-text items-center rounded-full bg-sand pl-3 pr-1 text-sm transition focus-within:bg-surface focus-within:ring-2 focus-within:ring-palm-600">
      <span className="text-ink-mute" aria-hidden>₦</span>
      <input value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ""))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        inputMode="decimal" enterKeyHint="done" className="w-[64px] appearance-none border-0 bg-transparent p-0 pr-2 text-right font-semibold text-ink shadow-none outline-none ring-0 focus:outline-none focus-visible:outline-none" aria-label={`Price of ${item.itemName}`} />
    </label>
  );
}

export default function ShoppingPage() {
  const { state, catalog, act } = useApp();
  const [adding, setAdding] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [hideBought, setHideBought] = useState(false);
  const [toAdd, setToAdd] = useState<ParsedItem[]>([]);

  const items = state.shopping;
  const bought = items.filter((i) => i.isPurchased);
  const total = items.reduce((s, i) => s + i.price, 0);
  const spent = bought.reduce((s, i) => s + i.price, 0);
  const pct = items.length ? bought.length / items.length : 0;
  const cats = CATEGORIES.filter((c) => items.some((i) => i.category === c)).concat([...new Set(items.map((i) => i.category))].filter((c) => !CATEGORIES.includes(c)));
  const visible = items.filter((i) => (cat === "All" || i.category === cat) && (!hideBought || !i.isPurchased) && (!q || i.itemName.toLowerCase().includes(q.toLowerCase())));
  const groups = cats.filter((c) => visible.some((i) => i.category === c));
  const r = 46, c = 2 * Math.PI * r;

  const onList = (name: string) => findFood(name, items, (x) => x.itemName);
  const addItems = (list: ParsedItem[], success: string) =>
    act("addShoppingItems", { items: list.map((x) => ({ name: x.name, quantity: x.quantity, category: categorizeIngredient(x.name) })) }, { success });
  const add = async () => {
    if (!toAdd.length) return;
    const res = await addItems(toAdd, toAdd.length === 1 ? `${toAdd[0].name} added to your list.` : `${toAdd.length} items added to your list.`);
    if (res.ok) { setAdding(false); setToAdd([]); }
  };
  // Ticking an item as bought also puts it in the kitchen; the toast says so only when the kitchen did not have it.
  const toggle = (i: ShoppingItem) => {
    const newToKitchen = !i.isPurchased && !state.pantry.some((p) => p.isAvailable && findFood(i.itemName, [p], (x) => x.name));
    return act("toggleShoppingItem", { id: i.id }, { success: newToKitchen ? `${i.itemName} is now in your kitchen.` : undefined });
  };
  const fill = () => {
    const { add: more, remove, kept } = planFill(state.slots, catalog.meals, items, state.pantry);
    if (!more.length && !remove.length) {
      return act("fillShoppingFromPlan", { items: [], remove: [] }, { success: kept ? "Your list already has what the meals need. The rest is in your kitchen." : "Your list already has everything this week's meals need." });
    }
    const parts = [more.length && `Added ${more.length} item${more.length === 1 ? "" : "s"}`, remove.length && `took off ${remove.length} already in your kitchen`].filter(Boolean).join(", ");
    return act("fillShoppingFromPlan", { items: more, remove }, { success: `${parts.charAt(0).toUpperCase()}${parts.slice(1)}.` });
  };
  const openAdd = () => { setToAdd([]); setAdding(true); };

  return (
    <>
      <PrintableShoppingList items={state.shopping} household={state.household?.name} week={state.plan?.title} />
      <div className="print:hidden">
      <header className="no-print mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0"><h1 className="truncate text-[22px] font-bold leading-tight sm:text-[28px]">Shopping list</h1><p className="text-xs font-medium text-ink-mute">{state.plan?.title ?? "This week"}</p></div>
        <div className="relative flex shrink-0 items-center gap-2">
          <button onClick={openAdd} className="btn-primary"><Plus size={16} /> <span className="hidden sm:inline">Add item</span><span className="sm:hidden">Add</span></button>
          <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu" aria-label="More actions" className="grid h-11 w-11 place-items-center rounded-full glass shadow-card"><MoreHorizontal size={18} /></button>
          {menu && (
            <>
              <button className="fixed inset-0 z-10 cursor-default" aria-hidden tabIndex={-1} onClick={() => setMenu(false)} />
              <div role="menu" className="anim-pop absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-2xl glass-strong p-1.5 shadow-pop">
                {state.plan && <button role="menuitem" onClick={() => { setMenu(false); void fill(); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-sand"><Sparkles size={15} className="text-ink-mute" /> Fill from this week&apos;s meals</button>}
                <button role="menuitem" onClick={() => { setMenu(false); setHideBought((h) => !h); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-sand"><Check size={15} className="text-ink-mute" /> {hideBought ? "Show bought items" : "Hide bought items"}</button>
                <button role="menuitem" onClick={() => { setMenu(false); window.print(); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-sand"><Printer size={15} className="text-ink-mute" /> Print what&apos;s left to buy</button>
              </div>
            </>
          )}
        </div>
      </header>

      {!items.length ? (
        <>
          <Empty icon={<ShoppingBasket size={22} />} title="Nothing to buy yet" body="Fill the list from this week's meals, or tap the common items below." action={<div className="flex flex-wrap justify-center gap-2">{state.plan && <button onClick={() => void fill()} className="btn-primary"><Sparkles size={16} /> Fill from this week&apos;s meals</button>}<button onClick={openAdd} className="btn-outline">Type a list</button></div>} />
          {state.plan && <QuickChips className="mt-5" title="Tap to add" status={(n) => (onList(n) && !onList(n)!.isPurchased ? "have" : "none")} onTap={(n) => addItems([{ name: n, quantity: "" }], `${n} added to your list.`)} />}
          </>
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
            {state.plan && <button onClick={() => void fill()} className="no-print card flex w-full items-center gap-3 p-4 text-left transition hover:bg-surface/80">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime-100 text-palm-700"><Sparkles size={19} /></span>
              <span className="min-w-0"><span className="block text-[15px] font-bold">Fill from this week&apos;s meals</span><span className="block text-xs text-ink-mute">Adds what the meals need that isn&apos;t in your kitchen</span></span>
            </button>}
            <p className="no-print px-1 text-xs text-ink-mute">Prices are market estimates in naira. Tap any price to set what you actually pay.</p>
          </aside>

          <section className="min-w-0">
            <QuickChips className="mb-4" title="Tap to add" status={(n) => (onList(n) && !onList(n)!.isPurchased ? "have" : "none")} onTap={(n) => addItems([{ name: n, quantity: "" }], `${n} added to your list.`)} />
            <div className="no-print relative mb-3">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-mute" />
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
                          <li key={i.id} className={cx("card flex items-center gap-2.5 py-2 pl-3 pr-1.5", i.isPurchased && "bg-palm-50")}>
                            <button onClick={() => toggle(i)} role="checkbox" aria-checked={i.isPurchased} aria-label={`${i.itemName} bought`}
                              className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition", i.isPurchased ? "border-palm-600 bg-palm-600 text-white" : "border-line bg-surface hover:border-palm-400")}>{i.isPurchased && <Check size={14} strokeWidth={3} />}</button>
                            <div className="min-w-0 flex-1">
                              <p className={cx("truncate text-sm font-semibold", i.isPurchased && "text-ink-mute line-through")}>{i.itemName}</p>
                              {i.isPurchased
                                ? <p className="truncate text-xs text-ink-mute">{i.quantity} · in your kitchen</p>
                                : <AmountStepper className="mt-1" name={i.itemName} value={i.quantity} onChange={(quantity) => act("setShoppingQuantity", { id: i.id, quantity })} />}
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

      <Modal open={adding} onClose={() => setAdding(false)} title="Add to your list" subtitle="Several at once is fine."
        footer={<><button onClick={() => setAdding(false)} className="btn-ghost">Cancel</button><button onClick={add} disabled={!toAdd.length} className="btn-primary">Add {toAdd.length > 1 ? `${toAdd.length} items` : "to list"}</button></>}>
        <ListAdder items={toAdd} onItems={setToAdd} placeholder={"rice, beans, 2 onions, palm oil"}
          note={(n) => { const x = onList(n); return !x ? null : x.isPurchased ? "Bought: goes back on the list" : "Already on your list"; }} />
      </Modal>
      </div>
    </>
  );
}
