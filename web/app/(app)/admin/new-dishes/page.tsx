"use client";
import { Check, ExternalLink, Globe, RotateCcw, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/store";
import { Empty, Field, Modal, PageHeader, Spinner, cx } from "@/components/ui";
import { detailsFor, noteFor } from "@/lib/data/dish-details";
import { dishRecipe } from "@/lib/data/dish-recipes";
import { CUISINES } from "@/lib/data/seed";
import { approvalCategories, readIngredients } from "@/lib/found-dishes";
import { PERIODS, type FoundDish } from "@/lib/types";

const PERIOD_LABEL: Record<string, string> = { BREAKFAST: "Breakfast", LUNCH: "Lunch", DINNER: "Dinner" };
const CUISINE_CHOICES = CUISINES.filter((c) => c !== "Mixed Nigerian");
type Form = {
  id: string; name: string; cuisines: string[]; mealPeriods: string[]; category: string; ingredients: string; complete: boolean;
  description: string; defaultProtein: string; defaultSwallow: string;
};
const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

export default function NewDishesPage() {
  const { state, catalog, act, busy, toast } = useApp();
  const [show, setShow] = useState<FoundDish["status"]>("PENDING");
  const [form, setForm] = useState<Form | null>(null);
  const [source, setSource] = useState<FoundDish | null>(null);
  const [problem, setProblem] = useState("");
  if (!state.admin) return <Empty icon={<ShieldCheck size={22} />} title="Administrators only" body="Your account does not have access to this page." />;

  const all = state.admin.found ?? [];
  const rows = all.filter((d) => d.status === show);
  const set = (change: Partial<Form>) => { setProblem(""); setForm((f) => f && { ...f, ...change }); };

  const find = async () => {
    const r = await act("findNewDishes", {});
    if (!r.ok) return;
    const { added = 0, failed = [] } = (r.data ?? {}) as { added?: number; failed?: string[] };
    setShow("PENDING");
    toast(`${added ? `${added} new ${added === 1 ? "dish" : "dishes"} found.` : "No new dishes this time."}${failed.length ? ` ${failed.join(" and ")} did not answer.` : ""}`);
  };
  const open = (d: FoundDish) => {
    setSource(d); setProblem("");
    // Filled in where we know the dish. The tick stays off: the administrator must check the ingredients.
    setForm({ id: d.id, name: d.name, cuisines: [], mealPeriods: [], category: "", ingredients: "", description: "", defaultProtein: "", defaultSwallow: "", ...detailsFor(d.name), complete: false });
  };
  const recipe = form && dishRecipe(form.name);
  const approve = async () => {
    if (!form) return;
    const missing = !form.name.trim() ? "Give the dish a name." : !form.cuisines.length ? "Choose at least one cuisine." : !form.mealPeriods.length ? "Choose at least one meal time."
      : !form.category ? "Choose what kind of dish it is." : readIngredients(form.ingredients).problem ?? (form.complete ? "" : "Confirm that the ingredient list is complete.");
    if (missing) { setProblem(missing); return; }
    if ((await act("approveDish", form, { success: `${form.name} is on the menu.` })).ok) setForm(null);
  };

  return (
    <>
      <PageHeader eyebrow="Administration" title="New dishes" description="Look up Nigerian dishes on Wikipedia and Wikidata. Nobody sees a dish until you approve it."
        actions={<button onClick={find} disabled={!!busy} className="btn-primary">{busy === "findNewDishes" ? <Spinner /> : <Globe size={16} />} Find new dishes</button>} />
      {busy === "findNewDishes" && <p role="status" className="mb-4 rounded-2xl bg-lime-100 px-4 py-3 text-sm font-medium text-palm-800">Searching. This can take up to half a minute.</p>}

      <div className="mb-4 flex gap-1.5">
        {([["PENDING", "Waiting"], ["REJECTED", "Turned down"]] as const).map(([s, label]) => <button key={s} onClick={() => setShow(s)} aria-pressed={show === s} className={cx("chip shrink-0", show === s && "chip-on")}>{label} · {all.filter((d) => d.status === s).length}</button>)}
      </div>

      <div className="card divide-y divide-line">
        {!rows.length && <p className="p-6 text-center text-sm text-ink-mute">{show === "PENDING" ? "No dishes are waiting. Tap Find new dishes to search." : "You have not turned any dish down."}</p>}
        {rows.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1 basis-48">
              <p className="break-words text-[15px] font-semibold leading-snug">{d.name}</p>
              {d.status === "PENDING" && noteFor(d.name) && <p className="break-words text-xs text-ink-soft">{noteFor(d.name)}</p>}
              {d.otherNames && <p className="break-words text-xs text-ink-mute">Also called {d.otherNames}</p>}
              <a href={d.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-palm-700 underline">Read on {d.source} <ExternalLink size={12} /></a>
            </div>
            {d.status === "PENDING" ? (
              <div className="flex gap-2">
                <button onClick={() => act("rejectDish", { id: d.id }, { success: `${d.name} turned down.` })} disabled={!!busy} className="btn-outline btn-sm" aria-label={`Turn down ${d.name}`}><X size={14} /> Turn down</button>
                <button onClick={() => open(d)} disabled={!!busy} className="btn-primary btn-sm" aria-label={`Review ${d.name}`}><Check size={14} /> Review</button>
              </div>
            ) : <button onClick={() => act("rejectDish", { id: d.id, undo: true }, { success: `${d.name} is waiting again.` })} disabled={!!busy} className="btn-outline btn-sm" aria-label={`Put back ${d.name}`}><RotateCcw size={14} /> Put back</button>}
          </div>
        ))}
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} wide title="Add this dish to the menu" subtitle={source ? `Found on ${source.source}. Check each detail before you approve.` : undefined}
        footer={<><button onClick={() => setForm(null)} className="btn-ghost">Cancel</button><button onClick={approve} disabled={!!busy} className="btn-primary">{busy === "approveDish" && <Spinner />} Approve</button></>}>
        {form && (
          <div className="space-y-5">
            <p className="rounded-2xl bg-lime-100 px-4 py-3 text-sm font-medium text-palm-800">
              {source && detailsFor(source.name) ? "We filled this in for you. Recipes differ, so check the ingredients and correct anything that is wrong." : source && noteFor(source.name) || "We do not have the details of this dish. Read the source, then fill in the form."}
              {source && <> <a href={source.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Read on {source.source}</a></>}
            </p>
            <Field label="Name"><input className="input" value={form.name} maxLength={160} onChange={(e) => set({ name: e.target.value })} /></Field>
            <fieldset><legend className="label">Cuisine</legend><div className="flex flex-wrap gap-1.5">{CUISINE_CHOICES.map((c) => <button key={c} type="button" aria-pressed={form.cuisines.includes(c)} onClick={() => set({ cuisines: flip(form.cuisines, c) })} className={cx("chip", form.cuisines.includes(c) && "chip-on")}>{c}</button>)}</div></fieldset>
            <fieldset><legend className="label">Meal times</legend><div className="flex flex-wrap gap-1.5">{PERIODS.map((x) => <button key={x} type="button" aria-pressed={form.mealPeriods.includes(x)} onClick={() => set({ mealPeriods: flip(form.mealPeriods, x) })} className={cx("chip", form.mealPeriods.includes(x) && "chip-on")}>{PERIOD_LABEL[x]}</button>)}</div></fieldset>
            <Field label="Ingredients" hint="Separate with commas. Include oil, seasoning, crayfish, nuts and stock: households that avoid a food rely on this list.">
              <textarea className="input min-h-28" value={form.ingredients} maxLength={2000} onChange={(e) => set({ ingredients: e.target.value, complete: false })} />
            </Field>
            <label className="flex items-start gap-3 text-sm font-medium text-ink-soft"><input type="checkbox" checked={form.complete} onChange={(e) => set({ complete: e.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-palm-600" /> I have checked that this list has every ingredient.</label>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kind of dish"><select className="input" value={form.category} onChange={(e) => set({ category: e.target.value })}><option value="">Choose one</option>{approvalCategories(catalog).map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Eaten with (optional)"><select className="input" value={form.defaultSwallow} onChange={(e) => set({ defaultSwallow: e.target.value })}><option value="">No swallow</option>{catalog.swallows.filter((s) => s.isActive).map((s) => <option key={s.id}>{s.name}</option>)}</select></Field>
              <Field label="Usual protein (optional)"><input className="input" value={form.defaultProtein} maxLength={100} onChange={(e) => set({ defaultProtein: e.target.value })} /></Field>
              <Field label="Description (optional)" hint="In your own words. Do not copy the article."><input className="input" value={form.description} maxLength={500} onChange={(e) => set({ description: e.target.value })} /></Field>
            </div>
            {recipe && (
              <details className="rounded-2xl bg-ivory px-4 py-3 text-sm">
                <summary className="min-h-6 cursor-pointer font-semibold">See the recipe</summary>
                <p className="mt-3 text-ink-mute">For 4 people. Preparation {recipe.prepTime}, cooking {recipe.cookTime}. If you rename the dish, this recipe is not shown.</p>
                <ul className="mt-3 list-disc space-y-1 pl-5">{recipe.ingredients.map((x) => <li key={x}>{x}</li>)}</ul>
                <ol className="mt-3 list-decimal space-y-2 pl-5">{recipe.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                <p className="mt-3 text-ink-soft">{recipe.chefTips}</p>
              </details>
            )}
            {problem && <p role="alert" className="text-sm font-medium text-danger">{problem}</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
