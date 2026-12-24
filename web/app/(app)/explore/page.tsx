"use client";
import { CalendarPlus, Search, Wand2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MealDetail, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { MealThumb } from "@/components/meal-card";
import { cx, Field, Modal, PageHeader, Spinner } from "@/components/ui";
import { MEAL_SPICE_BLENDS, PROTEIN_PREP_STYLES, SOUPS_AND_STEWS } from "@/lib/data/kitchen-catalog";
import { avoidFrom, drinkConflicts, foundIn, inWords, mealConflicts, namedConflicts, safeHarmony, UNKNOWN } from "@/lib/avoid";
import { alignAccompaniments, type FoodHarmonyResult } from "@/lib/engine/harmonizer";
import { DAY_NAMES, PREF_LEVELS } from "@/lib/types";

type Card = { key: string; name: string; tag: string; body: string; meta?: string; ingredients?: string; prefCategory?: string; inactive?: boolean };
const TABS = ["Meals", "Soups", "Swallows", "Proteins", "Drinks", "Pepper soups", "Stews catalog", "Protein styles", "Spice blends"] as const;
const LEVEL_LABEL: Record<string, string> = { FAVOURITE: "Favourite", PREFERRED: "Preferred", SOMETIMES: "Sometimes", AVOID: "Avoid", NEVER: "Never" };

export default function ExplorePage() {
  const { state, catalog, act, busy } = useApp();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Meals");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<MealRef | null>(null);
  const [food, setFood] = useState("");
  const [pairing, setPairing] = useState<FoodHarmonyResult | null>(null);
  const [slot, setSlot] = useState({ day: 0, period: "LUNCH" });
  const [adding, setAdding] = useState(false);

  // Nothing the household never eats is suggested here, as a dish or as something to go with one.
  const avoid = avoidFrom(state.preferences);
  const harmony = pairing && safeHarmony(avoid, pairing, catalog);
  const clash = pairing ? namedConflicts(avoid, pairing.primaryFood, catalog) : [];
  const hidden = (c: Card) => {
    const found = tab === "Meals" ? mealConflicts(avoid, catalog.meals.find((m) => m.id === c.key)!, catalog)
      : tab === "Drinks" ? drinkConflicts(avoid, { name: c.name, ingredients: c.ingredients ?? "" })
      : tab === "Proteins" ? foundIn(avoid, c.name)
      : [...namedConflicts(avoid, c.name, catalog), ...foundIn(avoid, c.ingredients, c.body, c.tag)];
    // Something set to "Never" by name stays here, so it can be changed back.
    return prefOf(c) !== "NEVER" && found.some((x) => x !== UNKNOWN);
  };

  const cards: Card[] = useMemo(() => {
    switch (tab) {
      case "Meals": return catalog.meals.map((m) => ({ key: m.id, name: m.name, tag: m.category, body: m.description, meta: m.associatedCuisines, ingredients: m.ingredients, prefCategory: "MEAL", inactive: !m.isActive }));
      case "Soups": return catalog.soups.map((s) => ({ key: s.id, name: s.name, tag: s.regionCuisine, body: s.description, ingredients: s.ingredients, prefCategory: "SOUP", inactive: !s.isActive }));
      case "Swallows": return catalog.swallows.map((s) => ({ key: s.id, name: s.name, tag: s.baseIngredient, body: `Pairs with ${s.compatibleSoups}`, prefCategory: "SWALLOW", inactive: !s.isActive }));
      case "Proteins": return catalog.proteins.map((p) => ({ key: p.id, name: p.name, tag: p.category, body: "", prefCategory: "PROTEIN", inactive: !p.isActive }));
      case "Drinks": return catalog.drinks.map((d) => ({ key: d.id, name: d.name, tag: d.type, body: d.ingredients, meta: d.regionCuisine, ingredients: d.ingredients, prefCategory: "DRINK", inactive: !d.isActive }));
      case "Pepper soups": return catalog.pepperSoups.map((p) => ({ key: p.id, name: p.name, tag: p.proteinBase, body: `Serve with ${p.suitablePairings}`, inactive: !p.isActive }));
      case "Stews catalog": return SOUPS_AND_STEWS.map((s) => ({ key: s.name, name: s.name, tag: s.category, body: s.description, meta: `${s.heritage} · ${s.cookTime}`, ingredients: s.keyIngredients }));
      case "Protein styles": return PROTEIN_PREP_STYLES.map((s) => ({ key: s.name, name: s.name, tag: s.style, body: s.description, meta: `${s.suitableMeats} · ${s.cookTime}` }));
      default: return MEAL_SPICE_BLENDS.map((s) => ({ key: s.name, name: s.name, tag: s.targetMeal, body: s.description, meta: s.usageTip, ingredients: s.spices }));
    }
  }, [tab, catalog]);

  const tags = ["All", ...[...new Set(cards.map((c) => c.tag).filter(Boolean))].sort()];
  const matching = cards.filter((c) => !c.inactive && (filter === "All" || c.tag === filter) && (!q || `${c.name} ${c.body} ${c.meta ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  const prefOf = (c: Card) => state.preferences.find((p) => p.category === c.prefCategory && p.itemName === c.name)?.level ?? "";
  const shown = avoid.active ? matching.filter((c) => !hidden(c)) : matching;

  const addToPlan = async () => {
    if (!harmony) return;
    const r = await act("assignMeal", { day: slot.day, period: slot.period, mealName: harmony.primaryFood, soupName: harmony.selectedSoup ?? "", drinkName: harmony.selectedDrink ?? "", proteinName: harmony.selectedProtein ?? "" },
      { success: `${harmony.primaryFood} added to ${DAY_NAMES[slot.day]} ${slot.period.toLowerCase()} and locked.` });
    if (r.ok) setAdding(false);
  };

  return (
    <>
      <PageHeader eyebrow="Discover" title="Food explorer" description="Browse the dishes behind your timetable, set how often each should appear, and find what goes with what." />

      <section className="adire mb-7 rounded-[28px] p-5 text-white sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Wand2 size={18} className="text-lime-400" /> What goes with it?</h2>
        <p className="mt-1 text-sm text-white/70">Type any food to see the soup, protein and drink that go with it.</p>
        <form onSubmit={(e) => { e.preventDefault(); if (food.trim()) setPairing(alignAccompaniments(food.trim())); }} className="mt-3 flex flex-wrap gap-2">
          <input className="input max-w-md flex-1 border-transparent" value={food} onChange={(e) => setFood(e.target.value)} placeholder="Type a food, e.g. Amala, Jollof rice, Beans" aria-label="Food to pair" maxLength={80} />
          <button className="btn-accent" disabled={!food.trim()}>Find pairing</button>
        </form>
        {harmony && clash.length > 0 && <p role="alert" className="anim-pop mt-5 rounded-3xl bg-surface p-4 text-sm font-medium text-danger">{harmony.primaryFood} has {inWords(clash)}, and your household&apos;s choices leave that out, so we won&apos;t pair or plan it.</p>}
        {harmony && !clash.length && (
          <div className="anim-pop mt-5 rounded-3xl bg-surface p-4 text-ink">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="eyebrow">{harmony.foodCategory}</p><p className="text-xl font-bold">{harmony.primaryFood}</p></div>
              <div className="flex gap-2">
                <button onClick={() => setOpen({ mealName: harmony.primaryFood })} className="btn-outline btn-sm">View recipe</button>
                <button onClick={() => setAdding(true)} className="btn-primary btn-sm"><CalendarPlus size={14} /> Add to plan</button>
              </div>
            </div>
            {harmony.culinaryExplanation && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{harmony.culinaryExplanation}</p>}
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div><dt className="eyebrow">Best with</dt><dd className="font-semibold">{harmony.selectedSoup ?? "Nothing fits your choices"}</dd></div>
              <div><dt className="eyebrow">Protein</dt><dd className="font-semibold">{harmony.selectedProtein ?? "Nothing fits your choices"}</dd></div>
              <div><dt className="eyebrow">Drink</dt><dd className="font-semibold">{harmony.selectedDrink ?? "Nothing fits your choices"}</dd></div>
            </dl>
          </div>
        )}
      </section>

      <div role="tablist" className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setFilter("All"); }} className={cx("chip shrink-0", tab === t && "chip-on")}>{t}</button>)}
      </div>
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-ink-mute" />
          <input className="input pl-10" placeholder={`Search ${tab.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        </div>
        {tags.length > 2 && <select className="input w-auto max-w-[260px]" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">{tags.map((t) => <option key={t}>{t}</option>)}</select>}
      </div>

      <p className="mb-3 text-xs font-semibold text-ink-mute">{shown.length} {shown.length === 1 ? "result" : "results"}{matching.length > shown.length && <> · {matching.length - shown.length} hidden by <Link href="/profile#avoid" className="text-palm-600 hover:underline">foods you don&apos;t eat</Link></>}</p>
      {!shown.length ? <p className="card p-8 text-center text-sm text-ink-mute">Nothing matches your search. Try a different word or clear the filter.</p> : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((c) => (
            <article key={c.key} className="card flex flex-col overflow-hidden p-2.5">
              {c.prefCategory && <button onClick={() => setOpen({ mealName: c.name, ingredients: c.ingredients })} aria-label={`Open ${c.name}`} className="mb-3 block overflow-hidden rounded-2xl"><MealThumb name={c.name} drink={c.prefCategory === "DRINK"} className="aspect-[16/9] w-full" /></button>}
              <div className="flex flex-1 flex-col px-1.5 pb-1.5">
              {c.tag && <span className="badge self-start bg-sand text-ink-soft">{c.tag}</span>}
              <h3 className="mt-2 text-[15px] font-semibold leading-snug">{c.name}</h3>
              {c.body && <p className="mt-1 line-clamp-3 text-sm text-ink-soft">{c.body}</p>}
              {c.meta && <p className="mt-1.5 line-clamp-2 text-xs text-ink-mute">{c.meta}</p>}
              <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                <button onClick={() => setOpen({ mealName: c.name, ingredients: c.ingredients })} className="text-xs font-semibold text-palm-600 hover:underline">Recipe &amp; pairing</button>
                {c.prefCategory && (
                  <select value={prefOf(c)} onChange={(e) => act("setPreference", { category: c.prefCategory, itemName: c.name, level: e.target.value })} aria-label={`Preference for ${c.name}`}
                    className={cx("rounded-lg border px-2 py-1 text-xs font-semibold", prefOf(c) === "FAVOURITE" || prefOf(c) === "PREFERRED" ? "border-palm-200 bg-palm-50 text-palm-700" : prefOf(c) === "AVOID" || prefOf(c) === "NEVER" ? "border-red-200 bg-danger-soft text-danger" : "border-line bg-surface text-ink-soft")}>
                    <option value="">No preference</option>
                    {PREF_LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
                  </select>
                )}
              </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add to this week" subtitle={harmony?.primaryFood}
        footer={<><button onClick={() => setAdding(false)} className="btn-ghost">Cancel</button><button onClick={addToPlan} disabled={!!busy} className="btn-primary">{busy === "assignMeal" && <Spinner />} Add and lock</button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Day"><select className="input" value={slot.day} onChange={(e) => setSlot({ ...slot, day: Number(e.target.value) })}>{DAY_NAMES.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></Field>
          <Field label="Meal"><select className="input" value={slot.period} onChange={(e) => setSlot({ ...slot, period: e.target.value })}><option value="BREAKFAST">Breakfast</option><option value="LUNCH">Lunch</option><option value="DINNER">Dinner</option></select></Field>
        </div>
        <p className="mt-4 text-sm text-ink-mute">This replaces whatever is planned for that meal and locks it so regenerating keeps it.</p>
      </Modal>
      <MealDetail meal={open} onClose={() => setOpen(null)} />
    </>
  );
}
