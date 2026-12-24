"use client";
import { BookOpen, ImageOff, Refrigerator, RotateCcw, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { MealThumb } from "@/components/meal-card";
import { MealDetail, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { Empty, Modal, PageHeader, Spinner, Stat, cx } from "@/components/ui";
import { CUISINES } from "@/lib/data/seed";
import { checkDishes, type DishCheck, type DishKind } from "@/lib/test-kitchen";

const KINDS: DishKind[] = ["Meals", "Soups", "Swallows", "Drinks"];
const SHOW = {
  all: { label: "Everything", test: () => true },
  photo: { label: "No photo", test: (d: DishCheck) => !d.photo },
  recipe: { label: "No recipe", test: (d: DishCheck) => !d.recipe },
  missing: { label: "Missing ingredients", test: (d: DishCheck) => d.missing.length > 0 },
} as const;
type Show = keyof typeof SHOW;

export default function DishCheckPage() {
  const { state, catalog, act, busy, toast } = useApp();
  const [kind, setKind] = useState<DishKind>("Meals");
  const [show, setShow] = useState<Show>("all");
  const [cuisine, setCuisine] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<MealRef | null>(null);
  const [confirm, setConfirm] = useState<"stock" | "undo" | null>(null);
  const admin = state.user.role === "admin";
  const all = useMemo(() => (admin ? checkDishes(catalog, state.pantry) : []), [admin, catalog, state.pantry]);
  if (!admin) return <Empty icon={<ShieldCheck size={22} />} title="Administrators only" body="Your account does not have access to this page." />;

  const testItems = state.pantry.filter((p) => p.testStock).length;
  const ofKind = all.filter((d) => d.kind === kind && (!cuisine || d.cuisines.includes(cuisine)) && d.name.toLowerCase().includes(q.trim().toLowerCase()));
  const rows = ofKind.filter(SHOW[show].test);

  const run = async (type: "stockTestKitchen" | "undoTestKitchen") => {
    setConfirm(null);
    const r = await act(type, {});
    if (!r.ok) return;
    const { added = 0, restocked = 0 } = (r.data ?? {}) as { added?: number; restocked?: number };
    toast(type === "undoTestKitchen" ? "Test items removed. Your own items are as they were."
      : added || restocked ? `Kitchen stocked: ${added} added${restocked ? `, ${restocked} put back in stock` : ""}.` : "Your kitchen already has everything.");
  };

  return (
    <>
      <PageHeader eyebrow="Administration" title="Dish check" description="Every active dish with its photo, recipe and ingredients. Tap one to open it as a household sees it."
        actions={<>
          {testItems > 0 && <button onClick={() => setConfirm("undo")} disabled={!!busy} className="btn-outline">{busy === "undoTestKitchen" ? <Spinner /> : <RotateCcw size={16} />} Undo test stock</button>}
          <button onClick={() => setConfirm("stock")} disabled={!!busy} className="btn-primary">{busy === "stockTestKitchen" ? <Spinner /> : <Refrigerator size={16} />} Stock everything (testing)</button>
        </>} />
      {testItems > 0 && <p role="status" className="mb-4 rounded-2xl bg-lime-100 px-4 py-3 text-sm font-medium text-palm-800">Your kitchen has {testItems} test {testItems === 1 ? "item" : "items"}. Your plans treat them as real food until you undo.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active dishes" value={all.length} /><Stat label="With a photo" value={all.filter((d) => d.photo).length} tone="gold" />
        <Stat label="With a recipe" value={all.filter((d) => d.recipe).length} tone="suya" /><Stat label="Ready to cook" value={all.filter((d) => !d.missing.length).length} tone="ink" />
      </div>

      <div className="my-4 space-y-3">
        <div className="flex gap-1.5 overflow-x-auto">{KINDS.map((k) => <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={cx("chip shrink-0", kind === k && "chip-on")}>{k} · {all.filter((d) => d.kind === k).length}</button>)}</div>
        <div className="flex gap-1.5 overflow-x-auto">{(Object.keys(SHOW) as Show[]).map((s) => <button key={s} onClick={() => setShow(s)} aria-pressed={show === s} className={cx("chip shrink-0", show === s && "chip-on")}>{SHOW[s].label} · {ofKind.filter(SHOW[s].test).length}</button>)}</div>
        <div className="flex flex-wrap gap-3">
          <input className="input w-auto min-w-[200px] flex-1" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search dishes" />
          <select className="input w-auto min-w-[160px] flex-1" value={cuisine} onChange={(e) => setCuisine(e.target.value)} aria-label="Cuisine">
            <option value="">All cuisines</option>
            {CUISINES.filter((c) => c !== "Mixed Nigerian").map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="card divide-y divide-line">
        {!rows.length && <p className="p-6 text-center text-sm text-ink-mute">Nothing matches.</p>}
        {rows.map((d) => (
          <button key={d.id} onClick={() => setOpen({ mealName: d.name, ingredients: d.ingredients })} className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-sand/60">
            <MealThumb small name={d.name} drink={d.kind === "Drinks"} className="h-16 w-16 shrink-0 rounded-2xl" />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold leading-snug">{d.name}</span>
              {d.cuisines && <span className="block truncate text-xs text-ink-mute">{d.cuisines}</span>}
              <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {!d.photo && <span className="badge bg-sand text-ink-mute"><ImageOff size={11} /> No photo</span>}
                {!d.recipe && <span className="badge bg-suya-100 text-suya-700"><BookOpen size={11} /> No recipe yet</span>}
                <span className={cx("badge", d.missing.length ? "bg-gold-100 text-gold-600" : "bg-palm-100 text-palm-700")}><Refrigerator size={11} /> {d.have} of {d.total} in kitchen</span>
              </span>
              {d.recipe && <span className="mt-1.5 block text-xs text-ink-soft">Recipe shown: {d.recipe}</span>}
              {d.missing.length > 0 && <span className="mt-0.5 block text-xs text-ink-mute">Missing: {d.missing.join(", ")}</span>}
            </span>
          </button>
        ))}
      </div>

      <MealDetail meal={open} onClose={() => setOpen(null)} />
      <Modal open={confirm === "stock"} onClose={() => setConfirm(null)} title="Stock your kitchen for testing?" footer={<><button onClick={() => setConfirm(null)} className="btn-ghost">Cancel</button><button onClick={() => run("stockTestKitchen")} className="btn-primary">Stock everything</button></>}>
        <p className="text-sm leading-relaxed text-ink-soft">Every ingredient in the catalogue goes into your own kitchen. Items you already have are not added twice, and nobody else&apos;s kitchen changes. You can undo this at any time.</p>
      </Modal>
      <Modal open={confirm === "undo"} onClose={() => setConfirm(null)} title="Undo the test stock?" footer={<><button onClick={() => setConfirm(null)} className="btn-ghost">Cancel</button><button onClick={() => run("undoTestKitchen")} className="btn-danger">Undo test stock</button></>}>
        <p className="text-sm leading-relaxed text-ink-soft">Only the items this button added are removed. Anything it put back in stock is marked finished again. Your own items stay.</p>
      </Modal>
    </>
  );
}
