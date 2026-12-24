"use client";
import { Check, Plus, Save, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { ALLERGY_NOTE, avoidedFoods, cleanFoods, FOOD_GROUPS } from "@/lib/avoid";
import { useApp } from "./store";
import { cx, Spinner } from "./ui";

/** Tick the common allergens and meats, or type any other food. */
export function AvoidPicker({ foods, onChange }: { foods: string[]; onChange: (foods: string[]) => void }) {
  const [text, setText] = useState("");
  const labels = FOOD_GROUPS.map((g) => g.label);
  const typed = foods.filter((f) => !labels.includes(f));
  const toggle = (f: string) => onChange(foods.includes(f) ? foods.filter((x) => x !== f) : [...foods, f]);
  const add = () => { if (text.trim()) { onChange(cleanFoods([...foods, text])); setText(""); } };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {FOOD_GROUPS.map((g) => {
          const on = foods.includes(g.label);
          return (
            <button key={g.label} type="button" onClick={() => toggle(g.label)} aria-pressed={on}
              className={cx("flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition", on ? "border-palm-600 bg-palm-50" : "border-line bg-surface hover:bg-ivory")}>
              <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-md border", on ? "border-palm-600 bg-palm-600 text-white" : "border-ink-mute/40")}>{on && <Check size={13} strokeWidth={3} />}</span>
              <span className="min-w-0"><span className="block text-sm font-semibold">{g.label}</span><span className="block text-xs text-ink-mute">{g.hint}</span></span>
            </button>
          );
        })}
      </div>
      <div>
        <label htmlFor="avoid-other" className="label">Anything else?</label>
        <div className="flex gap-2">
          <input id="avoid-other" className="input min-w-0 flex-1" value={text} onChange={(e) => setText(e.target.value)} maxLength={60} placeholder="e.g. okra, snail, bitterleaf"
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} onBlur={add} />
          <button type="button" onClick={add} disabled={!text.trim()} className="btn-outline shrink-0"><Plus size={16} /> Add</button>
        </div>
        {typed.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">{typed.map((f) => (
            <li key={f} className="flex items-center gap-1 rounded-full border border-line bg-ivory py-1 pl-3 pr-1 text-xs font-semibold">{f}
              <button type="button" onClick={() => toggle(f)} className="grid h-7 w-7 place-items-center rounded-full text-ink-mute hover:bg-surface hover:text-danger" aria-label={`Remove ${f}`}><X size={13} /></button>
            </li>
          ))}</ul>
        )}
      </div>
      <p className="flex gap-2.5 rounded-2xl border border-suya-100 bg-suya-50 px-4 py-3 text-sm text-ink-soft"><ShieldAlert size={18} className="mt-0.5 shrink-0 text-suya-600" /><span>{ALLERGY_NOTE}</span></p>
    </div>
  );
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** What changed on the plan after a food was ruled out. */
export function planChange(data: unknown): string {
  const { replaced = 0, empty = 0 } = (data ?? {}) as { replaced?: number; empty?: number };
  const n = (x: number, what: string) => `${x} planned ${x === 1 ? "meal" : "meals"} ${what}`;
  return [replaced ? n(replaced, `${replaced === 1 ? "was" : "were"} swapped.`) : "", empty ? n(empty, `${empty === 1 ? "is" : "are"} now empty because nothing else fits.`) : ""].filter(Boolean).join(" ");
}

export function AvoidFoodsCard() {
  const { state, act, busy, toast } = useApp();
  const saved = avoidedFoods(state.preferences);
  const [draft, setDraft] = useState<string[] | null>(null);
  const foods = draft ?? saved;
  const save = async () => {
    const r = await act("setAvoidedFoods", { foods });
    if (!r.ok) return;
    setDraft(null);
    toast(`Saved. ${planChange(r.data)}`.trim());
  };
  return (
    <section id="avoid" className="card mt-6 scroll-mt-24 p-5">
      <h2 className="text-lg font-semibold">Foods we don&apos;t eat</h2>
      <p className="mb-4 mt-1 text-sm text-ink-mute">Dishes with these foods stay out of your timetable, swaps, drinks and suggestions. Planned meals that have one are swapped when you save.</p>
      <AvoidPicker foods={foods} onChange={setDraft} />
      <button onClick={save} disabled={!!busy || same(foods, saved)} className="btn-primary mt-4">{busy === "setAvoidedFoods" ? <Spinner /> : <Save size={16} />} Save foods we don&apos;t eat</button>
    </section>
  );
}
