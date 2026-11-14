"use client";
import { Check, ChefHat, Pencil, Plus, RotateCcw, Search, Sparkles, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AiAnswer, MealDetail, useAi, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { MealThumb } from "@/components/meal-card";
import { cx, Empty, Field, Modal, Spinner } from "@/components/ui";
import { FOODSTUFF_SUGGESTIONS } from "@/lib/data/seed";
import { analyzePantryMatch } from "@/lib/engine/recommendation";
import type { PantryItem } from "@/lib/types";

const SUGGEST = FOODSTUFF_SUGGESTIONS as Record<string, string[]>;
const CATEGORIES = Object.keys(SUGGEST);

export default function PantryPage() {
  const { state, catalog, act, busy } = useApp();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<PantryItem | null>(null);
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], quantity: "" });
  const [picked, setPicked] = useState<string[]>([]);
  const [confirm, setConfirm] = useState<null | "resetPantry" | "clearPantry">(null);
  const [open, setOpen] = useState<MealRef | null>(null);
  const ai = useAi();

  const have = new Set(state.pantry.map((p) => p.name.toLowerCase()));
  const filtered = state.pantry.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));
  const groups = [...new Set(filtered.map((p) => p.category))].sort();
  const available = state.pantry.filter((p) => p.isAvailable);

  const matches = useMemo(() => {
    if (!available.length) return [];
    return catalog.meals.filter((m) => m.isActive)
      .map((m) => ({ meal: m, match: analyzePantryMatch(m.name, m.category, m.ingredients, state.pantry) }))
      .filter((x) => x.match.matchPercentage >= 50)
      .sort((a, b) => b.match.matchPercentage - a.match.matchPercentage).slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog.meals, state.pantry]);

  const openAdd = () => { setForm({ name: "", category: CATEGORIES[0], quantity: "" }); setPicked([]); setAdding(true); };
  const saveAdd = async () => {
    let ok = true;
    if (picked.length) ok = (await act("addPantryStaples", { names: picked, category: form.category })).ok;
    if (ok && form.name.trim()) ok = (await act("addPantryItem", form, { success: "Added to your kitchen." })).ok;
    else if (ok && picked.length) setAdding(false);
    if (ok) setAdding(false);
  };
  const heritage = state.household ? (state.household.primaryCuisine === "Mixed Nigerian" ? state.household.secondaryCuisine : state.household.primaryCuisine) : "Nigerian";

  return (
    <>
      <header className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0"><h1 className="truncate text-[22px] font-bold leading-tight sm:text-[28px]">My kitchen</h1><p className="text-xs font-medium text-ink-mute">{available.length} of {state.pantry.length} items in stock</p></div>
        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => setConfirm("resetPantry")} className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-card" aria-label="Reset to common staples" title="Reset to common staples"><RotateCcw size={17} /></button>
          <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add<span className="hidden sm:inline"> foodstuff</span></button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="min-w-0">
          <div className="relative mb-4">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-mute" />
            <input className="input pl-11" placeholder="Search your kitchen" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search your kitchen" />
          </div>
          {!state.pantry.length ? (
            <Empty icon={<ChefHat size={22} />} title="Your kitchen is empty" body="Add the foodstuff you have at home, or start from a list of common Nigerian staples." action={<div className="flex gap-2"><button onClick={() => act("resetPantry", {}, { success: "Kitchen stocked with common staples." })} disabled={!!busy} className="btn-outline">Use common staples</button><button onClick={openAdd} className="btn-primary">Add foodstuff</button></div>} />
          ) : !filtered.length ? (
            <p className="card p-6 text-center text-sm text-ink-mute">Nothing in your kitchen matches “{q}”.</p>
          ) : (
            <div className="space-y-5">
              {groups.map((g) => (
                <div key={g}>
                  <h2 className="mb-2 px-1 text-sm font-bold">{g}</h2>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {filtered.filter((p) => p.category === g).map((p) => (
                      <li key={p.id} className={cx("card flex items-center gap-2.5 py-2 pl-3 pr-1.5", !p.isAvailable && "bg-sand/60 shadow-none")}>
                        <button role="checkbox" aria-checked={p.isAvailable} onClick={() => act("togglePantryItem", { id: p.id }, { optimistic: (st) => ({ ...st, pantry: st.pantry.map((x) => (x.id === p.id ? { ...x, isAvailable: !x.isAvailable } : x)) }) })} className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition", p.isAvailable ? "border-palm-600 bg-palm-600 text-white" : "border-line bg-white hover:border-palm-400")} aria-label={`${p.name} in stock`}>{p.isAvailable && <Check size={14} strokeWidth={3} />}</button>
                        <div className="min-w-0 flex-1">
                          <p className={cx("truncate text-sm font-semibold", !p.isAvailable && "text-ink-mute line-through")}>{p.name}</p>
                          <p className="truncate text-xs text-ink-mute">{p.isAvailable ? p.quantity : "Finished"}</p>
                        </div>
                        <button onClick={() => setEditing(p)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-mute hover:bg-sand hover:text-ink" aria-label={`Edit ${p.name}`}><Pencil size={15} /></button>
                        <button onClick={() => act("deletePantryItem", { id: p.id }, { success: `${p.name} removed.` })} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-mute hover:bg-danger-soft hover:text-danger" aria-label={`Remove ${p.name}`}><Trash2 size={15} /></button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <button onClick={() => setConfirm("clearPantry")} className="text-xs font-semibold text-ink-mute hover:text-danger">Empty my kitchen</button>
            </div>
          )}
        </section>

        <aside className="min-w-0 space-y-4">
          <div className="adire rounded-[28px] p-5 text-white">
            <p className="eyebrow !text-lime-400">{available.length} item{available.length === 1 ? "" : "s"} in stock</p>
            <h2 className="mt-1.5 text-xl font-bold">Plan the week from what you have</h2>
            <p className="mt-1.5 text-sm text-white/75">Rebuild the timetable so it leans on your kitchen first.</p>
            <button onClick={() => act("regenerateWeek", {}, { success: "Timetable rebuilt around your kitchen." })} disabled={!!busy || !available.length} className="btn-accent mt-4">{busy === "regenerateWeek" ? <Spinner /> : <Sparkles size={16} />} Design plan from my kitchen</button>
          </div>

          <div className="card p-5">
            <h2 className="text-lg font-bold">What can I cook now?</h2>
            {matches.length ? (
              <ul className="mt-3 space-y-1">
                {matches.map(({ meal, match }) => (
                  <li key={meal.id}>
                    <button onClick={() => setOpen({ mealName: meal.name })} className="flex w-full items-center gap-3 rounded-2xl p-1.5 text-left hover:bg-ivory">
                      <MealThumb name={meal.name} className="h-12 w-12 shrink-0 rounded-xl" />
                      <span className={cx("order-last shrink-0 rounded-full px-2.5 py-1 text-xs font-bold", match.canCookNow ? "bg-lime-100 text-palm-800" : "bg-suya-50 text-suya-700")}>{match.matchPercentage}%</span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{meal.name}</span><span className="block truncate text-xs text-ink-mute">{match.missingIngredients.length ? `Missing ${match.missingIngredients.slice(0, 2).join(", ")}` : "Ready to cook"}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-ink-mute">Tick a few items in stock to see matching dishes.</p>}
          </div>

          <div className="card p-5">
            <h2 className="text-lg font-bold">Ask the chef</h2>
            <p className="mt-1 text-sm text-ink-mute">Get two or three meal ideas using mostly what is in your kitchen.</p>
            <button onClick={() => ai.ask({ kind: "PANTRY", items: available.map((p) => p.name), heritage })} disabled={ai.loading || !available.length} className="btn-outline mt-3">{ai.loading ? <Spinner /> : <ChefHat size={16} />} Suggest meals</button>
            {ai.text && <div className="mt-4"><AiAnswer text={ai.text} live={ai.live} ownKeyFailed={ai.ownKeyFailed} /></div>}
          </div>
        </aside>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add foodstuff" subtitle="Pick from common items or type your own."
        footer={<><button onClick={() => setAdding(false)} className="btn-ghost">Cancel</button><button onClick={saveAdd} disabled={!!busy || (!form.name.trim() && !picked.length)} className="btn-primary">{busy && <Spinner />} Add {picked.length + (form.name.trim() ? 1 : 0) || ""} to kitchen</button></>}>
        <div className="space-y-4">
          <Field label="Category"><select className="input" value={form.category} onChange={(e) => { setForm({ ...form, category: e.target.value }); setPicked([]); }}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <div>
            <p className="label">Common items</p>
            <div className="flex flex-wrap gap-2">
              {(SUGGEST[form.category] ?? []).map((n) => {
                const owned = have.has(n.toLowerCase());
                const on = picked.includes(n);
                return <button key={n} type="button" disabled={owned} aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== n) : [...picked, n])} className={cx("chip", on && "chip-on", owned && "cursor-not-allowed opacity-45")}>{n}</button>;
              })}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Something else"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ofada rice" maxLength={120} /></Field>
            <Field label="Quantity (optional)"><input className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="e.g. 2 derica" maxLength={60} /></Field>
          </div>
        </div>
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit item"
        footer={<><button onClick={() => setEditing(null)} className="btn-ghost">Cancel</button><button disabled={!!busy || !editing?.name.trim()} onClick={async () => { if (editing && (await act("updatePantryItem", { ...editing }, { success: "Saved." })).ok) setEditing(null); }} className="btn-primary">Save</button></>}>
        {editing && (
          <div className="space-y-4">
            <Field label="Name"><input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} maxLength={120} /></Field>
            <Field label="Category"><select className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>{[...new Set([...CATEGORIES, editing.category])].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Quantity"><input className="input" value={editing.quantity} onChange={(e) => setEditing({ ...editing, quantity: e.target.value })} maxLength={60} /></Field>
          </div>
        )}
      </Modal>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm === "clearPantry" ? "Empty your kitchen?" : "Reset to common staples?"}
        footer={<><button onClick={() => setConfirm(null)} className="btn-ghost">Cancel</button><button onClick={async () => { const t = confirm!; setConfirm(null); await act(t, {}, { success: t === "clearPantry" ? "Kitchen emptied." : "Kitchen reset to common staples." }); }} className={confirm === "clearPantry" ? "btn-danger" : "btn-primary"}>{confirm === "clearPantry" ? "Empty kitchen" : "Reset kitchen"}</button></>}>
        <p className="text-sm leading-relaxed text-ink-soft">{confirm === "clearPantry" ? `All ${state.pantry.length} items will be removed from your kitchen. This cannot be undone.` : `Your current ${state.pantry.length} items will be replaced with the standard list of Nigerian staples. This cannot be undone.`}</p>
      </Modal>
      <MealDetail meal={open} onClose={() => setOpen(null)} />
    </>
  );
}
