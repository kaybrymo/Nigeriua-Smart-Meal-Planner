"use client";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { logoutAction } from "@/app/(auth)/actions";
import { avoidOf, mealConflicts } from "@/lib/avoid";
import { CUISINES } from "@/lib/data/seed";
import { effectiveServings } from "@/lib/engine/scaler";
import { NIGERIAN_STATES, type Meal, type Soup, type Swallow } from "@/lib/types";
import { AvoidPicker } from "./avoid-foods";
import { cx, Field, Logo, Spinner } from "./ui";

const STEPS = ["Household", "Cuisine", "Never eat", "Tastes"];
const ANY = "Popular across Nigeria";

function Counter({ label, hint, value, min, onChange }: { label: string; hint: string; value: number; min: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4">
      <div><p className="text-sm font-semibold">{label}</p><p className="text-xs text-ink-mute">{hint}</p></div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} className="btn-outline h-9 w-9 rounded-full p-0" aria-label={`Fewer ${label}`}><Minus size={15} /></button>
        <span className="display w-6 text-center text-xl font-semibold" aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(30, value + 1))} className="btn-outline h-9 w-9 rounded-full p-0" aria-label={`More ${label}`}><Plus size={15} /></button>
      </div>
    </div>
  );
}

export function OnboardingWizard({ userName, meals: all, soups, swallows, market }: { userName: string; meals: Meal[]; soups: Soup[]; swallows: Swallow[]; market: boolean }) {
  const first = userName.split(" ")[0];
  const [step, setStep] = useState(0);
  const [name, setName] = useState(`${userName.split(" ").slice(-1)[0]} Family`);
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(2);
  const [state, setState] = useState("Lagos");
  const [city, setCity] = useState("Lagos");
  const [phone, setPhone] = useState("");
  const [primary, setPrimary] = useState("");
  const [secondary, setSecondary] = useState("");
  const [mixed, setMixed] = useState<string[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [foods, setFoods] = useState<string[]>([]);
  const [nothing, setNothing] = useState(false);
  const [stock, setStock] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isMixed = primary === "Mixed Nigerian";
  const heritage = CUISINES.filter((c) => c !== "Mixed Nigerian" && c !== "Popular across Nigeria");
  const everything = isMixed && mixed.length === heritage.length;
  const choosePrimary = (c: string) => { setPrimary(c); if (c === secondary) setSecondary(""); if (everything) setMixed([]); };
  const meals = useMemo(() => { const avoid = avoidOf(foods); return all.filter((m) => !mealConflicts(avoid, m, { soups, swallows }).length); }, [all, soups, swallows, foods]);
  // Dishes are grouped by the cuisines the household chose, so a Yoruba home sees Yoruba food first,
  // a Hausa home sees Hausa food, and so on. Dishes eaten across Nigeria come last.
  const cuisinesOf = (m: Meal) => m.associatedCuisines.split(",").map((c) => c.trim());
  const own = (isMixed ? mixed : [primary, secondary]).filter((c) => c && c !== "Popular across Nigeria");
  const groups = own.map((c) => ({ cuisine: c, items: meals.filter((m) => cuisinesOf(m).includes(c)) }))
    .filter((g, i, all) => all.findIndex((x) => x.cuisine === g.cuisine) === i);
  const ownNames = new Set(groups.flatMap((g) => g.items.map((m) => m.name)));
  const popular = meals.filter((m) => cuisinesOf(m).includes("Popular across Nigeria") && !ownNames.has(m.name));
  const [showPopular, setShowPopular] = useState(false);
  const toggle = (list: string[], set: (x: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const canNext = step === 0 ? name.trim().length >= 2 && city.trim().length >= 2 : step === 1 ? !!primary && (!isMixed || mixed.length >= 2) : step === 2 ? nothing || foods.length > 0 : true;

  async function finish() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/action", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: "completeOnboarding", payload: {
          name: name.trim(), adultCount: adults, childrenCount: kids, primaryCuisine: primary,
          secondaryCuisine: isMixed ? mixed.join(", ") : secondary || ANY, state, city: city.trim(), phone: phone.trim(),
          favourites: favs.filter((f) => meals.some((m) => m.name === f)), avoid: foods, stockPantry: stock,
        } }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error || "We could not save your household. Please try again."); setSaving(false); return; }
      window.location.href = "/home";
    } catch {
      setError("You appear to be offline. Check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <div className="min-h-dvh bg-ivory">
      <header className="flex items-center justify-between px-5 py-4 sm:px-10">
        <Logo />
        <form action={logoutAction}><button className="btn-ghost btn-sm">Sign out</button></form>
      </header>
      <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-4">
        <ol className="mb-8 flex items-center gap-2" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-2">
              <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold", i < step ? "bg-palm-600 text-white" : i === step ? "bg-palm-100 text-palm-700 ring-2 ring-palm-600" : "bg-sand text-ink-mute")}>
                {i < step ? <Check size={14} /> : i + 1}
              </span>
              <span className={cx("whitespace-nowrap text-xs font-semibold", i === step ? "text-ink" : "sr-only text-ink-mute sm:not-sr-only")}>{s}</span>
              {i < STEPS.length - 1 && <span className={cx("h-0.5 flex-1 rounded", i < step ? "bg-palm-600" : "bg-line")} />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section className="anim-pop space-y-5">
            <div><h1 className="text-3xl font-semibold">Welcome, {first}. Who are we cooking for?</h1><p className="mt-1.5 text-sm text-ink-soft">Portions and recipes are scaled to the size of your household.</p></div>
            <Field label="Household name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Counter label="Adults" hint="1.0 portion each" value={adults} min={1} onChange={setAdults} />
              <Counter label="Children" hint="0.65 portion each" value={kids} min={0} onChange={setKids} />
            </div>
            <p className="rounded-xl bg-palm-50 px-4 py-3 text-sm text-palm-800">Recipes will be scaled to <strong>{effectiveServings(adults, kids)} servings</strong> per meal.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="State"><select className="input" value={state} onChange={(e) => setState(e.target.value)}>{NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="City or town"><input className="input" value={city} onChange={(e) => setCity(e.target.value)} maxLength={60} /></Field>
            </div>
            <Field label="Phone number (optional)" hint={market ? "Vendors use this to reach you about orders." : undefined}><input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} placeholder="0803 000 0000" /></Field>
          </section>
        )}

        {step === 1 && (
          <section className="anim-pop space-y-6">
            <div><h1 className="text-3xl font-semibold">Which cuisine is home?</h1><p className="mt-1.5 text-sm text-ink-soft">Choose what your household eats most. It leads your timetable.</p></div>
            <div>
              <p className="label">Main cuisine</p>
              <button type="button" onClick={() => { if (everything) { setPrimary(""); setMixed([]); } else { setPrimary("Mixed Nigerian"); setMixed(heritage); } }} aria-pressed={everything}
                className={cx("mb-3 flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition", everything ? "border-palm-600 bg-palm-50" : "border-line bg-surface hover:bg-ivory")}>
                <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-full border", everything ? "border-palm-600 bg-palm-600 text-white" : "border-ink-mute/40")}>{everything && <Check size={13} strokeWidth={3} />}</span>
                <span><span className="block text-sm font-semibold">I eat everything</span><span className="block text-xs text-ink-mute">Dishes from every part of Nigeria</span></span>
              </button>
              <div className="flex flex-wrap gap-2">{CUISINES.filter((c) => c !== "Popular across Nigeria").map((c) => <button key={c} type="button" onClick={() => choosePrimary(c)} aria-pressed={primary === c && !everything} className={cx("chip", primary === c && !everything && "chip-on")}>{c}</button>)}</div>
            </div>
            {!primary ? <p className="text-sm text-ink-mute">Choose one to continue.</p> : everything ? null : isMixed ? (
              <div>
                <p className="label">Pick the cuisines in your home (at least two)</p>
                <div className="flex flex-wrap gap-2">{heritage.map((c) => <button key={c} type="button" onClick={() => toggle(mixed, setMixed, c)} aria-pressed={mixed.includes(c)} className={cx("chip", mixed.includes(c) && "chip-on")}>{c}</button>)}</div>
              </div>
            ) : (
              <div>
                <p className="label">Second cuisine (optional)</p>
                <div className="flex flex-wrap gap-2">{CUISINES.filter((c) => c !== "Mixed Nigerian" && c !== primary).map((c) => <button key={c} type="button" onClick={() => setSecondary(secondary === c ? "" : c)} aria-pressed={secondary === c} className={cx("chip", secondary === c && "chip-on")}>{c}</button>)}</div>
              </div>
            )}
          </section>
        )}

        {step === 2 && (
          <section className="anim-pop space-y-5">
            <div><h1 className="text-3xl font-semibold">Any foods you don&apos;t eat?</h1><p className="mt-1.5 text-sm text-ink-soft">We keep dishes with these foods out of your plan, swaps and suggestions. You can change this later in your profile.</p></div>
            <button type="button" onClick={() => { setNothing(!nothing); setFoods([]); }} aria-pressed={nothing} className={cx("chip", nothing && "chip-on")}>{nothing && <Check size={13} />} We eat all foods</button>
            <AvoidPicker foods={foods} onChange={(f) => { setFoods(f); if (f.length) setNothing(false); }} />
          </section>
        )}

        {step === 3 && (
          <section className="anim-pop space-y-6">
            <div><h1 className="text-3xl font-semibold">Any family favourites?</h1><p className="mt-1.5 text-sm text-ink-soft">{everything ? "Pick from every part of Nigeria." : <>Your {isMixed ? "household's" : primary} dishes come first.</>} Favourites appear more often; you can skip this and fine-tune later in your profile.</p></div>
            {groups.map((g) => (
              <div key={g.cuisine}>
                <h2 className="mb-2.5 text-sm font-bold">{g.cuisine} dishes</h2>
                {g.items.length ? (
                  <div className="flex flex-wrap gap-2">{g.items.map((m) => <button key={m.name} type="button" onClick={() => toggle(favs, setFavs, m.name)} aria-pressed={favs.includes(m.name)} className={cx("chip", favs.includes(m.name) && "chip-on")}>{favs.includes(m.name) && <Check size={13} />}{m.name}</button>)}</div>
                ) : (
                  <p className="rounded-2xl bg-sand/60 px-4 py-3 text-sm text-ink-soft">{all.some((m) => cuisinesOf(m).includes(g.cuisine)) ? `No ${g.cuisine} dish fits the foods you don't eat.` : `We do not have ${g.cuisine} dishes in the catalog yet.`} Your plan will use other dishes you can eat.</p>
                )}
              </div>
            ))}
            <div>
              {showPopular || !groups.some((g) => g.items.length) ? (
                <>
                  <h2 className="mb-2.5 text-sm font-bold">Popular across Nigeria</h2>
                  <div className="flex flex-wrap gap-2">{popular.map((m) => <button key={m.name} type="button" onClick={() => toggle(favs, setFavs, m.name)} aria-pressed={favs.includes(m.name)} className={cx("chip", favs.includes(m.name) && "chip-on")}>{favs.includes(m.name) && <Check size={13} />}{m.name}</button>)}</div>
                </>
              ) : (
                <button type="button" onClick={() => setShowPopular(true)} className="btn-outline btn-sm">Also show dishes popular across Nigeria ({popular.length})</button>
              )}
            </div>
            <label className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
              <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} className="mt-0.5 h-4 w-4 accent-palm-600" />
              <span><span className="block text-sm font-semibold">Start my kitchen with common Nigerian staples</span><span className="block text-xs text-ink-mute">Rice, beans, garri, palm oil and more{foods.length ? ", without the foods you don't eat" : ""}. Tick only if you have most of them at home.</span></span>
            </label>
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">{error}</p>}
          </section>
        )}

        <div className="mt-9 flex items-center justify-between">
          <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0 || saving} className={cx("btn-ghost", step === 0 && "invisible")}><ArrowLeft size={16} /> Back</button>
          {step < 3 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canNext} className="btn-primary px-6">Continue <ArrowRight size={16} /></button>
          ) : (
            <button type="button" onClick={finish} disabled={saving} className="btn-accent px-6">{saving ? <><Spinner /> Building your timetable…</> : <><Sparkles size={16} /> Create my weekly plan</>}</button>
          )}
        </div>
      </main>
    </div>
  );
}
