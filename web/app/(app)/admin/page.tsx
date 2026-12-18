"use client";
import { Pencil, Plus, RotateCcw, ShieldCheck, Store, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useApp } from "@/components/store";
import { AdminWithdrawals } from "@/components/withdrawals";
import { cx, Empty, Field, Modal, PageHeader, Spinner, Stat, When } from "@/components/ui";

type FieldDef = { key: string; label: string; long?: boolean; hint?: string };
const KINDS: Record<string, { label: string; list: "meals" | "soups" | "swallows" | "proteins" | "drinks" | "pepperSoups"; fields: FieldDef[]; sub: string }> = {
  meal: { label: "Meals", list: "meals", sub: "category", fields: [
    { key: "name", label: "Name" }, { key: "category", label: "Category", hint: "e.g. Rice, Swallow, Legumes" }, { key: "description", label: "Description", long: true },
    { key: "mealPeriods", label: "Meal periods", hint: "Comma-separated: BREAKFAST,LUNCH,DINNER" }, { key: "associatedCuisines", label: "Cuisines", hint: "Comma-separated, e.g. Yoruba,Popular across Nigeria" },
    { key: "defaultProtein", label: "Default protein (optional)" }, { key: "defaultSoup", label: "Default soup (optional)" }, { key: "defaultSwallow", label: "Default swallow (optional)" },
    { key: "ingredients", label: "Ingredients", long: true, hint: "Comma-separated. Drives the shopping list and kitchen matching." }] },
  soup: { label: "Soups", list: "soups", sub: "regionCuisine", fields: [{ key: "name", label: "Name" }, { key: "regionCuisine", label: "Cuisine" }, { key: "description", label: "Description", long: true }, { key: "ingredients", label: "Ingredients", long: true }] },
  swallow: { label: "Swallows", list: "swallows", sub: "baseIngredient", fields: [{ key: "name", label: "Name" }, { key: "baseIngredient", label: "Base ingredient" }, { key: "compatibleSoups", label: "Compatible soups", long: true }] },
  protein: { label: "Proteins", list: "proteins", sub: "category", fields: [{ key: "name", label: "Name" }, { key: "category", label: "Category" }] },
  drink: { label: "Drinks", list: "drinks", sub: "type", fields: [{ key: "name", label: "Name" }, { key: "type", label: "Type" }, { key: "regionCuisine", label: "Cuisine" }, { key: "ingredients", label: "Ingredients", long: true }] },
  pepperSoup: { label: "Pepper soups", list: "pepperSoups", sub: "proteinBase", fields: [{ key: "name", label: "Name" }, { key: "proteinBase", label: "Protein base" }, { key: "suitablePairings", label: "Suitable pairings" }] },
};

export default function AdminPage() {
  const { state, catalog, act, busy, setActingVendor } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<"Catalog" | "Vendors" | "Users" | "Withdrawals">("Catalog");
  const [kind, setKind] = useState("meal");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Record<string, unknown> | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const a = state.admin;
  const market = state.features.market;
  if (!a) return <Empty icon={<ShieldCheck size={22} />} title="Administrators only" body="Your account does not have access to this page." />;

  const def = KINDS[kind];
  const rows = (catalog[def.list] as unknown as Record<string, unknown>[]).filter((r) => !q || String(r.name).toLowerCase().includes(q.toLowerCase()));
  const save = async () => { if ((await act("saveCatalogItem", { kind, item: edit! }, { success: "Catalog saved." })).ok) setEdit(null); };

  return (
    <>
      <PageHeader eyebrow="Administration" title="Admin dashboard" description={market ? "Manage the shared food catalog, marketplace vendors and user accounts." : "Manage the shared food catalog and user accounts."} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
        {market && <><Stat label="Commission earned" value={`₦${(a.earnings.commissionKobo / 100).toLocaleString("en-NG")}`} tone="gold" /><Stat label="Commission, last 30 days" value={`₦${(a.earnings.last30CommissionKobo / 100).toLocaleString("en-NG")}`} tone="gold" /></>}<Stat label="Users" value={a.stats.users} icon={<Users size={20} />} /><Stat label="Households" value={a.stats.households} tone="ink" /><Stat label="Weekly plans" value={a.stats.plans} tone="gold" />{market && <><Stat label="Orders" value={a.stats.orders} tone="suya" /><Stat label="Vendors" value={a.stats.vendors} icon={<Store size={20} />} /></>}
      </div>
      <div role="tablist" className="glass my-6 flex gap-1 rounded-full p-1 sm:w-fit">{(market ? (["Catalog", "Vendors", "Users", "Withdrawals"] as const) : (["Catalog", "Users"] as const)).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("min-h-9 flex-1 rounded-full px-5 py-2 text-sm font-semibold transition", tab === t ? "bg-surface text-ink shadow-sm" : "text-ink-mute hover:text-ink")}>{t}{t === "Withdrawals" && a.withdrawals.some((w) => w.status === "PENDING_APPROVAL") && <span className="ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-suya-600 px-1 text-[11px] font-bold text-white">{a.withdrawals.filter((w) => w.status === "PENDING_APPROVAL").length}</span>}</button>)}</div>

      {tab === "Catalog" && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex gap-1.5 overflow-x-auto">{Object.entries(KINDS).map(([k, d]) => <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={cx("chip shrink-0", kind === k && "chip-on")}>{d.label} · {catalog[d.list].length}</button>)}</div>
            <input className="input ml-auto w-auto min-w-[200px]" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search catalog" />
            <button onClick={() => setEdit(kind === "meal" ? { mealPeriods: "LUNCH,DINNER", associatedCuisines: "Popular across Nigeria" } : {})} className="btn-primary"><Plus size={16} /> Add</button>
          </div>
          <div className="card divide-y divide-line">
            {!rows.length && <p className="p-6 text-center text-sm text-ink-mute">Nothing matches.</p>}
            {rows.map((r) => (
              <div key={String(r.id)} className="flex items-center gap-3 px-4 py-2.5">
                <div className="min-w-0 flex-1"><p className={cx("truncate text-sm font-semibold", !r.isActive && "text-ink-mute line-through")}>{String(r.name)}</p><p className="truncate text-xs text-ink-mute">{String(r[def.sub] ?? "")}</p></div>
                <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft"><input type="checkbox" checked={!!r.isActive} onChange={() => act("toggleCatalogActive", { kind, id: r.id })} className="h-4 w-4 accent-palm-600" aria-label={`${String(r.name)} active`} /> Active</label>
                <button onClick={() => setEdit({ ...r })} className="rounded-lg p-2 text-ink-mute hover:bg-sand hover:text-ink" aria-label={`Edit ${String(r.name)}`}><Pencil size={15} /></button>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "Vendors" && (
        <>
          <div className="mb-4 flex justify-end"><button onClick={() => setConfirmReset(true)} className="btn-outline"><RotateCcw size={16} /> Reset demo vendors</button></div>
          <div className="card divide-y divide-line">
            {a.vendors.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{v.businessName}{v.isDemo && <span className="badge ml-2 bg-sand text-ink-mute">Demo</span>}</p><p className="truncate text-xs text-ink-mute">{v.contactName} · {v.phone} · {v.city}, {v.state}</p></div>
                <select value={v.status} onChange={(e) => act("setVendorStatus", { vendorId: v.id, status: e.target.value }, { success: `${v.businessName} is now ${e.target.value.toLowerCase()}.` })} aria-label={`Status of ${v.businessName}`} className={cx("rounded-lg border px-2 py-1.5 text-xs font-semibold", v.status === "ACTIVE" ? "border-palm-200 bg-palm-50 text-palm-700" : "border-red-200 bg-danger-soft text-danger")}>{["ACTIVE", "PENDING", "SUSPENDED", "REJECTED"].map((s) => <option key={s}>{s}</option>)}</select>
                <button onClick={() => { setActingVendor(v.id); router.push("/vendor"); }} className="btn-outline btn-sm">Manage orders &amp; stock</button>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "Withdrawals" && <AdminWithdrawals items={a.withdrawals} />}

      {tab === "Users" && (
        <div className="card divide-y divide-line">
          {a.users.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{u.name}{u.id === state.user.id && <span className="ml-2 text-xs font-normal text-ink-mute">(you)</span>}</p><p className="truncate text-xs text-ink-mute">{u.email} · joined <When iso={u.createdAt} /></p></div>
              <select value={u.role} disabled={u.id === state.user.id} onChange={(e) => act("setUserRole", { userId: u.id, role: e.target.value }, { success: `${u.name} is now ${e.target.value === "admin" ? "an administrator" : "a regular user"}.` })} aria-label={`Role of ${u.name}`} className="rounded-lg border border-line bg-surface px-2 py-1.5 text-xs font-semibold disabled:opacity-60"><option value="user">User</option><option value="admin">Administrator</option></select>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!edit} onClose={() => setEdit(null)} wide title={`${edit?.id ? "Edit" : "Add"} ${def.label.toLowerCase().replace(/s$/, "")}`} footer={<><button onClick={() => setEdit(null)} className="btn-ghost">Cancel</button><button onClick={save} disabled={!!busy || !String(edit?.name ?? "").trim()} className="btn-primary">{busy === "saveCatalogItem" && <Spinner />} Save</button></>}>
        {edit && <div className="grid gap-4 sm:grid-cols-2">{def.fields.map((f) => <div key={f.key} className={f.long ? "sm:col-span-2" : ""}><Field label={f.label} hint={f.hint}>{f.long ? <textarea className="input min-h-20" value={String(edit[f.key] ?? "")} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} /> : <input className="input" value={String(edit[f.key] ?? "")} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />}</Field></div>)}</div>}
      </Modal>
      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo vendors?" footer={<><button onClick={() => setConfirmReset(false)} className="btn-ghost">Cancel</button><button onClick={async () => { setConfirmReset(false); await act("resetDemoData", {}, { success: "Demo vendors restored." }); }} className="btn-danger">Reset demo vendors</button></>}>
        <p className="text-sm leading-relaxed text-ink-soft">The eight demo vendors and their stock are restored to their original prices. Every order placed with a demo vendor is deleted. Real vendors and their orders are not touched.</p>
      </Modal>
    </>
  );
}
