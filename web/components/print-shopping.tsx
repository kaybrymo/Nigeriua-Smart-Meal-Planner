"use client";
import type { ShoppingItem } from "@/lib/types";

const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;
const ORDER = ["Staples, Tubers & Grains", "Proteins & Seafood", "Vegetables & Fresh Produce", "Spices, Seasonings & Oils", "Traditional Drinks & Beverages", "Household & Other"];

/**
 * A printer-friendly market list: only items still to buy, grouped by section, with tick boxes.
 * Hidden on screen; shown only when printing.
 */
export function PrintableShoppingList({ items, household, week }: { items: ShoppingItem[]; household?: string; week?: string }) {
  // Merge lines that differ only in capitalisation (lists saved before duplicates were merged).
  const portions = (q: string) => { const m = /^(\d+)\s+portions?$/.exec(q.trim()); return m ? Number(m[1]) : null; };
  const merged = new Map<string, ShoppingItem>();
  for (const i of items.filter((x) => !x.isPurchased)) {
    const key = i.itemName.trim().toLowerCase();
    const cur = merged.get(key);
    if (!cur) { merged.set(key, { ...i }); continue; }
    const a = portions(cur.quantity), b = portions(i.quantity);
    merged.set(key, { ...cur, price: Math.max(cur.price, i.price), quantity: a != null && b != null ? `${a + b} portions` : `${cur.quantity}, ${i.quantity}` });
  }
  const toBuy = [...merged.values()];
  const sections = [...ORDER, ...new Set(toBuy.map((i) => i.category).filter((c) => !ORDER.includes(c)))]
    .map((c) => ({ name: c, list: toBuy.filter((i) => i.category === c).sort((a, b) => a.itemName.localeCompare(b.itemName)) }))
    .filter((s) => s.list.length);
  const total = toBuy.reduce((s, i) => s + i.price, 0);
  const printed = new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="print-sheet hidden print:block">
      <header className="flex items-end justify-between border-b-2 border-[#1f4a33] pb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1f4a33]">Smart Meal Planner</p>
          <h1 className="mt-0.5 text-[26px] font-bold leading-tight text-black">Market list</h1>
          <p className="text-[12px] text-[#444]">{[household, week].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="text-right text-[12px] text-[#444]">
          <p>{printed}</p>
          <p className="mt-1 text-[13px] text-black"><strong>{toBuy.length}</strong> items · about <strong>{naira(total)}</strong></p>
        </div>
      </header>

      {!toBuy.length ? (
        <p className="mt-8 text-center text-[14px]">Everything on your list is bought. Nothing to take to the market.</p>
      ) : (
        <div className="mt-4 columns-2 gap-8">
          {sections.map((s) => (
            <section key={s.name} className="mb-4 break-inside-avoid">
              <h2 className="mb-1 flex items-baseline justify-between border-b border-[#bbb] pb-0.5 text-[11px] font-bold uppercase tracking-wider text-[#1f4a33]">
                <span>{s.name}</span><span className="font-semibold text-[#666]">{naira(s.list.reduce((t, i) => t + i.price, 0))}</span>
              </h2>
              <ul>
                {s.list.map((i) => (
                  <li key={i.id} className="flex items-baseline gap-2 border-b border-dotted border-[#ccc] py-[3px] text-[12px] leading-snug">
                    <span aria-hidden className="mt-[2px] inline-block h-[11px] w-[11px] shrink-0 rounded-[2px] border border-[#333]" />
                    <span className="flex-1 text-black">{i.itemName}{i.quantity && <span className="text-[#666]"> · {i.quantity}</span>}</span>
                    <span className="shrink-0 tabular-nums text-[#333]">{naira(i.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <footer className="mt-4 break-inside-avoid border-t-2 border-[#1f4a33] pt-3 text-[12px]">
        <div className="flex justify-between text-[13px]"><span>Estimated total</span><strong>{naira(total)}</strong></div>
        <p className="mt-3 font-semibold text-black">Also buy</p>
        {[0, 1, 2].map((n) => <div key={n} className="mt-4 border-b border-[#999]" />)}
        <p className="mt-3 text-[10px] text-[#777]">Prices are market estimates. Tick each item as you buy it.</p>
      </footer>
    </div>
  );
}
