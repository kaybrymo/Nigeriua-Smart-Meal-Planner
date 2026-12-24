"use client";
import { KeyRound, Save, X } from "lucide-react";
import { useState } from "react";
import { AvoidFoodsCard, planChange } from "@/components/avoid-foods";
import { GeminiKeyCard } from "@/components/gemini-key";
import { useApp } from "@/components/store";
import { cx, Field, PageHeader, Spinner } from "@/components/ui";
import { CookAlertsCard } from "@/components/cook-alerts";
import { ThemeCard } from "@/components/theme";
import { CUISINES } from "@/lib/data/seed";
import { effectiveServings } from "@/lib/engine/scaler";
import { NIGERIAN_STATES, PREF_LEVELS } from "@/lib/types";

const LEVEL_LABEL: Record<string, string> = { FAVOURITE: "Favourite", PREFERRED: "Preferred", SOMETIMES: "Sometimes", AVOID: "Avoid", NEVER: "Never" };
const PREF_TABS = [["MEAL", "Meals"], ["PROTEIN", "Proteins"], ["SOUP", "Soups"], ["SWALLOW", "Swallows"], ["DRINK", "Drinks"]] as const;

export default function ProfilePage() {
  const { state, catalog, act, busy, toast } = useApp();
  const h = state.household!;
  const mixedInit = h.primaryCuisine === "Mixed Nigerian";
  const [f, setF] = useState({ name: h.name, adultCount: h.adultCount, childrenCount: h.childrenCount, primaryCuisine: h.primaryCuisine, secondaryCuisine: mixedInit ? "Popular across Nigeria" : h.secondaryCuisine, state: h.state, city: h.city, phone: h.phone });
  const [mixed, setMixed] = useState<string[]>(mixedInit ? h.secondaryCuisine.split(",").map((s) => s.trim()).filter(Boolean) : []);
  const [userName, setUserName] = useState(state.user.name);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState("");
  const [tab, setTab] = useState<(typeof PREF_TABS)[number][0]>("MEAL");
  const isMixed = f.primaryCuisine === "Mixed Nigerian";
  const heritage = CUISINES.filter((c) => c !== "Mixed Nigerian" && c !== "Popular across Nigeria");
  const states = NIGERIAN_STATES.includes(f.state) ? NIGERIAN_STATES : [f.state, ...NIGERIAN_STATES];

  const names: Record<string, string[]> = {
    MEAL: catalog.meals.filter((m) => m.isActive).map((m) => m.name), PROTEIN: catalog.proteins.filter((m) => m.isActive).map((m) => m.name),
    SOUP: catalog.soups.filter((m) => m.isActive).map((m) => m.name), SWALLOW: catalog.swallows.filter((m) => m.isActive).map((m) => m.name),
    DRINK: catalog.drinks.filter((m) => m.isActive).map((m) => m.name),
  };
  const level = (name: string) => state.preferences.find((p) => p.category === tab && p.itemName === name)?.level ?? "";

  const saveHousehold = () => act("updateHousehold", { ...f, secondaryCuisine: isMixed ? mixed.join(", ") : f.secondaryCuisine }, { success: "Household saved. Regenerate your plan to apply cuisine changes." });
  const changePassword = async () => {
    setPwError("");
    if (pw.next !== pw.confirm) { setPwError("The two new passwords do not match."); return; }
    const r = await act("changePassword", { current: pw.current, next: pw.next }, { success: "Password changed." });
    if (r.ok) setPw({ current: "", next: "", confirm: "" });
  };

  return (
    <>
      <PageHeader eyebrow="Account" title="Profile & preferences" description="Your household details shape portions and cuisine. Preferences decide how often each dish appears." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-4 p-5">
          <h2 className="text-lg font-semibold">Household</h2>
          <Field label="Household name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={80} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Adults"><input className="input" type="number" min={1} max={30} value={f.adultCount} onChange={(e) => setF({ ...f, adultCount: Number(e.target.value) })} /></Field>
            <Field label="Children"><input className="input" type="number" min={0} max={30} value={f.childrenCount} onChange={(e) => setF({ ...f, childrenCount: Number(e.target.value) })} /></Field>
          </div>
          <p className="rounded-xl bg-palm-50 px-4 py-2.5 text-sm text-palm-800">Recipes scale to <strong>{effectiveServings(f.adultCount, f.childrenCount)} servings</strong>.</p>
          <Field label="Primary cuisine"><select className="input" value={f.primaryCuisine} onChange={(e) => setF({ ...f, primaryCuisine: e.target.value })}>{CUISINES.filter((c) => c !== "Popular across Nigeria").map((c) => <option key={c}>{c}</option>)}</select></Field>
          {isMixed ? (
            <div><p className="label">Cuisines in your home (at least two)</p><div className="flex flex-wrap gap-2">{heritage.map((c) => <button key={c} type="button" aria-pressed={mixed.includes(c)} onClick={() => setMixed(mixed.includes(c) ? mixed.filter((x) => x !== c) : [...mixed, c])} className={cx("chip", mixed.includes(c) && "chip-on")}>{c}</button>)}</div></div>
          ) : (
            <Field label="Second cuisine"><select className="input" value={f.secondaryCuisine} onChange={(e) => setF({ ...f, secondaryCuisine: e.target.value })}>{CUISINES.filter((c) => c !== "Mixed Nigerian").map((c) => <option key={c}>{c}</option>)}</select></Field>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Field label="State"><select className="input" value={f.state} onChange={(e) => setF({ ...f, state: e.target.value })}>{states.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="City or town"><input className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} maxLength={60} /></Field>
          </div>
          <Field label="Phone number" hint={state.features.market ? "Shared with a vendor only when you place an order." : undefined}><input className="input" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} maxLength={30} /></Field>
          <button onClick={saveHousehold} disabled={!!busy || !f.name.trim() || !f.city.trim() || (isMixed && mixed.length < 2)} className="btn-primary">{busy === "updateHousehold" ? <Spinner /> : <Save size={16} />} Save household</button>
        </section>

        <div className="space-y-6">
          <ThemeCard />
          <CookAlertsCard />
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Account</h2>
            <Field label="Email address"><input className="input" value={state.user.email} disabled /></Field>
            <Field label="Your name"><input className="input" value={userName} onChange={(e) => setUserName(e.target.value)} maxLength={80} /></Field>
            <button onClick={() => act("updateProfile", { name: userName }, { success: "Name updated." })} disabled={!!busy || userName.trim().length < 2 || userName === state.user.name} className="btn-outline">Update name</button>
          </section>
          <GeminiKeyCard />
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-semibold">Change password</h2>
            <Field label="Current password"><input className="input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
            <Field label="New password" hint="At least 8 characters, with a letter and a number."><input className="input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
            <Field label="Confirm new password" error={pwError}><input className="input" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
            <button onClick={changePassword} disabled={!!busy || !pw.current || !pw.next || !pw.confirm} className="btn-outline">{busy === "changePassword" ? <Spinner /> : <KeyRound size={16} />} Change password</button>
          </section>
        </div>
      </div>

      <AvoidFoodsCard />

      <section className="card mt-6 p-5">
        <h2 className="text-lg font-semibold">Food preferences</h2>
        <p className="mt-1 text-sm text-ink-mute">Favourites appear more often. “Avoid” makes a dish rare, and “Never” takes it out of your timetable for good.</p>
        <div role="tablist" className="mt-4 flex gap-1.5 overflow-x-auto pb-1">{PREF_TABS.map(([k, label]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cx("chip shrink-0", tab === k && "chip-on")}>{label}</button>)}</div>
        <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {names[tab].map((n) => (
            <li key={n} className="flex items-center justify-between gap-3 border-b border-line py-2">
              <span className="min-w-0 truncate text-sm">{n}</span>
              <select value={level(n)} onChange={async (e) => { const r = await act("setPreference", { category: tab, itemName: n, level: e.target.value }); const m = r.ok ? planChange(r.data) : ""; if (m) toast(m); }} aria-label={`Preference for ${n}`}
                className={cx("shrink-0 rounded-lg border px-2 py-1 text-xs font-semibold", ["FAVOURITE", "PREFERRED"].includes(level(n)) ? "border-palm-200 bg-palm-50 text-palm-700" : ["AVOID", "NEVER"].includes(level(n)) ? "border-red-200 bg-danger-soft text-danger" : "border-line bg-surface text-ink-soft")}>
                <option value="">No preference</option>{PREF_LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
              </select>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-6 p-5">
        <h2 className="text-lg font-semibold">Excluded meals</h2>
        <p className="mt-1 text-sm text-ink-mute">Meals you marked “Can&apos;t get it” or “Never suggest”. Remove one to allow it back on your timetable.</p>
        {!state.exclusions.length ? <p className="mt-3 text-sm text-ink-mute">No meals are excluded.</p> : (
          <ul className="mt-3 flex flex-wrap gap-2">{state.exclusions.map((e) => (
            <li key={e.id} className="flex items-center gap-1.5 rounded-full border border-line bg-ivory py-1 pl-3 pr-1 text-xs font-semibold">
              {e.itemName}<span className="font-normal text-ink-mute">{e.isTemporaryUnavailable ? "unavailable" : "never"}</span>
              <button onClick={() => act("removeExclusion", { id: e.id }, { success: `${e.itemName} can be suggested again.` })} className="rounded-full p-1 text-ink-mute hover:bg-surface hover:text-danger" aria-label={`Allow ${e.itemName} again`}><X size={13} /></button>
            </li>
          ))}</ul>
        )}
      </section>
      <p className="mt-6 text-xs text-ink-mute">Food photos are from Wikimedia Commons. <a href="/credits" className="font-semibold text-palm-600 hover:underline">See photo credits</a></p>
    </>
  );
}
