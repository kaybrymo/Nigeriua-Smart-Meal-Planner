"use client";
import { BookOpen, ChefHat, Clock, Search, X } from "lucide-react";
import { FOOD_SEARCH_EVENT as OPEN_EVENT, takeEarlySearch } from "./food-search-open";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PROTEIN_PREP_STYLES, SOUPS_AND_STEWS } from "@/lib/data/kitchen-catalog";
import { avoidFrom, foundIn, mealConflicts, namedConflicts, UNKNOWN } from "@/lib/avoid";
import { hasWrittenRecipe } from "@/lib/engine/harmonizer";
import { MealThumb, todayIndex } from "./meal-card";
import { MealDetail, type MealRef } from "./meal-detail";
import { useApp } from "./store";
import { cx, Modal } from "./ui";


const RECENT_KEY = "nsmp_recent_food_searches";
const POPULAR = ["Nigerian Jollof Rice", "Egusi soup", "Moi moi", "Pounded yam", "Efo riro", "Nigerian Fried Rice", "Ogbono soup", "Zobo"];

type Food = { name: string; kind: string; ingredients?: string; drink?: boolean; written: boolean; words: string };

/** Lower case without accents, so "Ọ̀fẹ̀" finds "ofe" and "àmàlà" finds "amala". */
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function score(f: Food, terms: string[], whole: string): number {
  if (!terms.every((t) => f.words.includes(t))) return -1;
  const name = plain(f.name);
  let s = name.startsWith(whole) ? 40 : new RegExp(`(^|[^a-z])${whole.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(name) ? 25 : name.includes(whole) ? 15 : 0;
  if (f.written) s += 10;
  return s - name.length / 100;
}

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 6) : [];
  } catch { return []; }
}

export function FoodSearch() {
  const { state, catalog } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [meal, setMeal] = useState<MealRef | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const show = useCallback((query: string) => { setQ(query); setActive(0); setRecent(readRecent()); setOpen(true); }, []);
  useEffect(() => {
    const onOpen = (e: Event) => { e.preventDefault(); show(typeof (e as CustomEvent).detail === "string" ? (e as CustomEvent).detail : ""); };
    // "/" opens the search from anywhere, unless the person is typing in a box.
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || t?.closest("input, textarea, select, [contenteditable=true]")) return;
      e.preventDefault(); show("");
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    document.addEventListener("keydown", onKey);
    const waiting = takeEarlySearch();
    if (waiting !== null) show(waiting);
    return () => { window.removeEventListener(OPEN_EVENT, onOpen); document.removeEventListener("keydown", onKey); };
  }, [show]);
  useEffect(() => { if (open) requestAnimationFrame(() => input.current?.focus()); }, [open]);

  const foods = useMemo(() => {
    const seen = new Set<string>();
    const out: Food[] = [];
    const add = (name: string, kind: string, extra = "", ingredients?: string, drink = false) => {
      // "Egusi Soup" and "Egusi Soup (Melon Seed Soup)" are the same dish listed twice: keep the first.
      const key = plain(name).replace(/\s*\(.*\)\s*$/, "");
      if (!name || seen.has(key)) return;
      seen.add(key);
      out.push({ name, kind, ingredients, drink, written: hasWrittenRecipe(name), words: plain(`${name} ${extra}`) });
    };
    catalog.meals.filter((m) => m.isActive).forEach((m) => add(m.name, m.category || "Meal", `${m.description} ${m.associatedCuisines}`, m.ingredients));
    catalog.soups.filter((s) => s.isActive).forEach((s) => add(s.name, "Soup", `${s.regionCuisine} ${s.description}`, s.ingredients));
    SOUPS_AND_STEWS.forEach((s) => add(s.name, s.category || "Soup or stew", `${s.heritage} ${s.description}`, s.keyIngredients));
    catalog.swallows.filter((s) => s.isActive).forEach((s) => add(s.name, "Swallow", s.baseIngredient));
    catalog.pepperSoups.filter((p) => p.isActive).forEach((p) => add(p.name, "Pepper soup", p.proteinBase));
    PROTEIN_PREP_STYLES.forEach((p) => add(p.name, "Protein", `${p.style} ${p.suitableMeats}`));
    catalog.proteins.filter((p) => p.isActive).forEach((p) => add(p.name, "Protein", p.category));
    catalog.drinks.filter((d) => d.isActive).forEach((d) => add(d.name, "Drink", `${d.type} ${d.regionCuisine}`, d.ingredients, true));
    return out;
  }, [catalog]);

  const typed = q.trim();
  const results = useMemo(() => {
    const whole = plain(typed);
    const terms = whole.split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return foods.map((f) => ({ f, s: score(f, terms, whole) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).slice(0, 30).map((x) => x.f);
  }, [foods, typed]);
  const exact = results.some((f) => plain(f.name) === plain(typed));
  // The last row always offers the typed words themselves, so any food can be looked up.
  const rows: (Food | { typed: string })[] = typed && !exact ? [...results, { typed }] : results;

  const today = useMemo(() => {
    const day = todayIndex();
    return [...new Set(state.slots.filter((s) => s.dayOfWeek === day).flatMap((s) => [s.mealName, s.soupName]).filter((x): x is string => !!x))];
  }, [state.slots]);

  // Suggestions leave out what the household never eats. A food someone types is still found, with a note.
  const avoid = avoidFrom(state.preferences);
  const popular = POPULAR.filter((x) => !namedConflicts(avoid, x, catalog).filter((f) => f !== UNKNOWN).length);
  const has = (f: Food) => {
    const m = catalog.meals.find((x) => x.name === f.name);
    return (m ? mealConflicts(avoid, m, catalog) : [...namedConflicts(avoid, f.name, catalog), ...foundIn(avoid, f.ingredients)]).some((x) => x !== UNKNOWN);
  };

  const choose = (name: string, f?: Food) => {
    const clean = name.trim().slice(0, 80);
    if (!clean) return;
    const next = [clean, ...readRecent().filter((r) => plain(r) !== plain(clean))].slice(0, 6);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* storage full or blocked: recent searches are a nicety */ }
    setOpen(false);
    setMeal({ mealName: f?.name ?? clean, ingredients: f?.ingredients, tab: f && !f.written && !f.ingredients ? "Ask the chef" : undefined });
  };
  const pick = (row: (typeof rows)[number]) => ("typed" in row ? choose(row.typed) : choose(row.name, row));

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(rows.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter" && rows[active]) { e.preventDefault(); pick(rows[active]); }
  };
  useEffect(() => { document.getElementById(`food-option-${active}`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  const chips = (title: string, items: string[], icon?: React.ReactNode) => items.length > 0 && (
    <div>
      <p className="eyebrow mb-2 flex items-center gap-1.5">{icon}{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((x) => <button key={x} onClick={() => choose(x, foods.find((f) => plain(f.name) === plain(x)))} className="chip max-w-full truncate">{x}</button>)}
      </div>
    </div>
  );

  return (
    <>
      <Modal open={open} onClose={() => setOpen(false)} title="How do I cook…?" subtitle="Search any Nigerian food for its recipe, method and videos.">
        <div className="space-y-5">
          <div className="relative">
            <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-ink-mute" />
            <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} onKeyDown={onKey} maxLength={80}
              placeholder="e.g. Egusi soup, Moi moi, Ofada stew" aria-label="Search for a food" className="input pl-10 pr-10"
              role="combobox" aria-expanded={rows.length > 0} aria-controls="food-results" aria-activedescendant={rows.length ? `food-option-${active}` : undefined} autoComplete="off" enterKeyHint="search" />
            {q && <button onClick={() => { setQ(""); input.current?.focus(); }} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-mute hover:bg-sand" aria-label="Clear search"><X size={15} /></button>}
          </div>

          {!typed ? (
            <div className="space-y-4">
              {chips("Recent searches", recent, <Clock size={12} />)}
              {chips("On today's menu", today)}
              {chips("Popular", popular)}
            </div>
          ) : (
            <ul id="food-results" role="listbox" aria-label="Foods" className="-mx-2 max-h-[50dvh] space-y-0.5 overflow-y-auto">
              {rows.map((row, i) => (
                <li key={"typed" in row ? "typed" : row.name} id={`food-option-${i}`} role="option" aria-selected={i === active}>
                  <button onClick={() => pick(row)} onMouseEnter={() => setActive(i)}
                    className={cx("flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition", i === active ? "bg-palm-50" : "hover:bg-sand/60")}>
                    {"typed" in row ? (
                      <>
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-palm-600 text-lime-300"><ChefHat size={18} /></span>
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">How to cook &ldquo;{row.typed}&rdquo;</span><span className="block text-xs text-ink-mute">Cooking method and videos</span></span>
                      </>
                    ) : (
                      <>
                        <MealThumb small name={row.name} drink={row.drink} className="h-11 w-11 shrink-0 rounded-xl" />
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{row.name}</span><span className="block truncate text-xs text-ink-mute">{row.kind}</span></span>
                        {has(row) && <span className="badge shrink-0 bg-danger-soft text-danger">You don&apos;t eat this</span>}
                        {row.written && !has(row) && <span className="badge shrink-0 bg-lime-100 text-palm-800"><BookOpen size={11} /> Recipe</span>}
                      </>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Modal>
      <MealDetail meal={meal} onClose={() => setMeal(null)} />
    </>
  );
}
