"use client";
import { Bike, ChefHat, FlaskConical, Pencil, Phone, Plus, Trash2, Truck, Upload } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/store";
import { cx, Empty, Field, Modal, PageHeader, Spinner, Stat, When } from "@/components/ui";
import { naira } from "@/lib/engine/shopping";
import { CLOSED, orderNo, STATUS_LABEL, STATUS_TONE } from "@/lib/orders";
import { DEMO_VENDOR_1, DEMO_VENDOR_1_ID } from "@/lib/data/demo-vendors";
import { NIGERIAN_STATES, type InventoryItem, type Order, type Vendor } from "@/lib/types";

const INV_CATEGORIES = ["Grains & Tubers", "Vegetables & Peppers", "Proteins", "Spices & Aromatics", "Oils & Condiments", "Other"];
const UNITS = ["kg", "bag", "basket", "tuber", "bunch", "bottle", "cup", "portion", "pack", "10kg"];
const CSV_SAMPLE = "product,category,unit,price,stock,min order,available,description\nRice,Grains & Tubers,bag,28000,40,1,yes,Long grain parboiled\nPalm Oil,Oils & Condiments,bottle,9000,25,1,yes,Fresh red oil";

type Dispatch = { order: Order; status: string; mode: "own" | "courier"; name: string; phone: string; ref: string };
const shortNo = (id: string) => id.slice(-6).toUpperCase();
const ownRiders = (store: string, phone: string) => [
  { label: "My own bike", name: `${store} Rider (In-House Bike)`, phone, prefix: "OWN-BIKE" },
  { label: "Store staff", name: `${store} Staff Drop-off`, phone, prefix: "INHOUSE" },
  { label: "Store errand rider", name: "Musa (Store Rider)", phone, prefix: "OWN-BIKE" },
];
const COURIERS = [
  { label: "Gokada", name: "Babatunde Alabi (Gokada)", phone: "0803 456 7891", prefix: "GOK" },
  { label: "Kwik Delivery", name: "Emeka Okonkwo (Kwik)", phone: "0812 345 6789", prefix: "KWI" },
  { label: "MAX.ng Logistics", name: "Ibrahim Danladi (MAX.ng)", phone: "0809 876 5432", prefix: "MAX" },
  { label: "Chowdeck Fleet", name: "Tunde Bakare (Chowdeck)", phone: "0701 234 5678", prefix: "CHO" },
  { label: "Ahmed Express", name: "Ahmed Musa (Ahmed Express)", phone: "0800 123 4567", prefix: "AHM" },
];

type BizForm = { businessName: string; contactName: string; phone: string; address: string; marketHub: string; city: string; state: string; pickupAvailable: boolean; dispatchAvailable: boolean; description: string; specialties: string };
const bizFrom = (v?: Vendor | null, name = ""): BizForm => ({
  businessName: v?.businessName ?? "", contactName: v?.contactName ?? name, phone: v?.phone ?? "", address: v?.address ?? "", marketHub: v?.marketHub ?? "",
  city: v?.city ?? "Lagos", state: v?.state ?? "Lagos", pickupAvailable: v?.pickupAvailable ?? true, dispatchAvailable: v?.dispatchAvailable ?? true, description: v?.description ?? "", specialties: v?.specialties ?? "",
});

function BusinessForm({ f, set }: { f: BizForm; set: (f: BizForm) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Business name"><input className="input" value={f.businessName} onChange={(e) => set({ ...f, businessName: e.target.value })} maxLength={120} /></Field>
      <Field label="Contact person"><input className="input" value={f.contactName} onChange={(e) => set({ ...f, contactName: e.target.value })} maxLength={80} /></Field>
      <Field label="Phone number"><input className="input" type="tel" value={f.phone} onChange={(e) => set({ ...f, phone: e.target.value })} maxLength={30} /></Field>
      <Field label="Market or hub (optional)"><input className="input" value={f.marketHub} onChange={(e) => set({ ...f, marketHub: e.target.value })} maxLength={120} placeholder="e.g. Mile 12 Market" /></Field>
      <div className="sm:col-span-2"><Field label="Shop address"><input className="input" value={f.address} onChange={(e) => set({ ...f, address: e.target.value })} maxLength={200} /></Field></div>
      <Field label="City"><input className="input" value={f.city} onChange={(e) => set({ ...f, city: e.target.value })} maxLength={60} /></Field>
      <Field label="State"><select className="input" value={f.state} onChange={(e) => set({ ...f, state: e.target.value })}>{(NIGERIAN_STATES.includes(f.state) ? NIGERIAN_STATES : [f.state, ...NIGERIAN_STATES]).map((s) => <option key={s}>{s}</option>)}</select></Field>
      <div className="sm:col-span-2"><Field label="What you sell (optional)"><input className="input" value={f.specialties} onChange={(e) => set({ ...f, specialties: e.target.value })} maxLength={200} placeholder="Grains, tubers, palm oil…" /></Field></div>
      <div className="sm:col-span-2"><Field label="Description (optional)"><textarea className="input min-h-20" value={f.description} onChange={(e) => set({ ...f, description: e.target.value })} maxLength={500} /></Field></div>
      <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={f.pickupAvailable} onChange={(e) => set({ ...f, pickupAvailable: e.target.checked })} className="h-4 w-4 accent-palm-600" /> Customers can pick up</label>
      <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" checked={f.dispatchAvailable} onChange={(e) => set({ ...f, dispatchAvailable: e.target.checked })} className="h-4 w-4 accent-palm-600" /> We deliver by dispatch rider</label>
    </div>
  );
}
const bizValid = (f: BizForm) => f.businessName.trim() && f.contactName.trim() && f.phone.trim() && f.address.trim() && f.city.trim() && (f.pickupAvailable || f.dispatchAvailable);

const NEXT: Record<string, (o: Order) => [string, string][]> = {
  PENDING_VENDOR_ACCEPTANCE: () => [["ACCEPTED", "Accept order"]],
  ACCEPTED: () => [["PREPARING", "Start preparing"]],
  PREPARING: (o) => [o.fulfillmentType === "DISPATCH" ? ["READY_FOR_DISPATCH", "Ready for dispatch"] : ["READY_FOR_PICKUP", "Ready for pickup"]],
  READY_FOR_PICKUP: () => [["COMPLETED", "Mark collected"]],
  READY_FOR_DISPATCH: () => [["OUT_FOR_DELIVERY", "Send out for delivery"]],
  OUT_FOR_DELIVERY: () => [["DELIVERED", "Mark delivered"]],
};

export default function VendorPage() {
  const { state, act, busy, actingVendorId, setActingVendor } = useApp();
  const v = state.vendor;
  const [tab, setTab] = useState<"Orders" | "Inventory" | "Business">("Orders");
  const [reg, setReg] = useState<BizForm>(bizFrom(null, state.user.name));
  const [biz, setBiz] = useState<BizForm | null>(null);
  const [item, setItem] = useState<Partial<InventoryItem> | null>(null);
  const [del, setDel] = useState<InventoryItem | null>(null);
  const [csvOpen, setCsvOpen] = useState(false);
  const [csv, setCsv] = useState("");
  const [csvResult, setCsvResult] = useState<{ totalRows: number; validRows: number; invalidRows: number; errors: string[]; warnings: string[] } | null>(null);
  const [reject, setReject] = useState<Order | null>(null);
  const [reason, setReason] = useState("");
  const [dispatch, setDispatch] = useState<Dispatch | null>(null);

  if (!v) {
    return (
      <>
        <PageHeader eyebrow="Market" title="Sell on the marketplace" description="Register your foodstuff business to list your prices and receive shopping requests from households near you." />
        <section className="mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-400 bg-gold-100 p-5">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-bold"><FlaskConical size={16} /> Try it first with a demo vendor</p>
            <p className="mt-1 text-sm text-ink-soft">Open the dashboard of {DEMO_VENDOR_1.businessName}, create a sample order and walk it through packing, assigning a rider and delivery. You only see orders you placed yourself.</p>
          </div>
          <button onClick={() => setActingVendor(DEMO_VENDOR_1_ID)} className="btn-accent">Open demo vendor</button>
        </section>
        <div className="card max-w-3xl p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold">Register your own business</h2>
          <BusinessForm f={reg} set={setReg} />
          <button onClick={() => act("registerVendor", reg, { success: "Your vendor business is live. Add your stock next." })} disabled={!!busy || !bizValid(reg)} className="btn-primary mt-6">{busy === "registerVendor" ? <Spinner /> : <ChefHat size={16} />} Register my business</button>
        </div>
      </>
    );
  }

  const orders = state.vendorOrders;
  const active = orders.filter((o) => !CLOSED.includes(o.status));
  const closed = orders.filter((o) => CLOSED.includes(o.status));
  const revenue = orders.filter((o) => ["COMPLETED", "DELIVERED"].includes(o.status)).reduce((s, o) => s + (o.finalTotal || o.totalEstimatedAmount), 0);
  const commissionPct = state.wallet.rewards.commissionBps / 100;
  const formBiz = biz ?? bizFrom(v);

  const advance = (o: Order, status: string) => {
    if (status === "READY_FOR_DISPATCH" || status === "OUT_FOR_DELIVERY") {
      const first = ownRiders(v.businessName, v.phone)[0];
      const assigned = !!o.dispatchName;
      setDispatch({ order: o, status, mode: assigned && !o.dispatchReference.startsWith("OWN-") && !o.dispatchReference.startsWith("INHOUSE-") ? "courier" : "own",
        name: o.dispatchName || first.name, phone: o.dispatchPhone || first.phone, ref: assigned ? o.dispatchReference : `${first.prefix}-${shortNo(o.id)}` });
    }
    else void act("updateOrderStatus", { id: o.id, status }, { success: `${orderNo(o.id)}: ${STATUS_LABEL[status]}. The customer has been notified.` });
  };
  const saveItem = async () => {
    const r = await act("saveInventoryItem", { ...item, price: Number(item!.price), stockQuantity: Number(item!.stockQuantity ?? 0), minimumOrderQuantity: Number(item!.minimumOrderQuantity ?? 1) }, { success: "Stock saved." });
    if (r.ok) setItem(null);
  };
  const upload = async () => {
    const r = await act<NonNullable<typeof csvResult>>("uploadInventoryCsv", { csv });
    if (r.ok && r.data) setCsvResult(r.data);
  };
  const onFile = async (file?: File) => { if (file) setCsv(await file.text()); };

  const orderCard = (o: Order) => (
    <article key={o.id} className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="eyebrow">{orderNo(o.id)} · <When iso={o.createdAt} /></p><h3 className="mt-1 text-lg font-semibold">{o.householdName}</h3><span className={cx("badge mt-1.5", STATUS_TONE[o.status])}>{STATUS_LABEL[o.status]}</span>{o.paymentStatus !== "UNPAID" && <span className={cx("badge ml-1.5 mt-1.5", o.paymentStatus === "REFUNDED" ? "bg-sand text-ink-soft" : "bg-lime-100 text-palm-800")}>{o.paymentStatus === "PAID" ? "Paid · released on completion" : o.paymentStatus === "PAID_OUT" ? "Paid to your wallet" : "Refunded to customer"}</span>}{o.paymentStatus === "PAID" && commissionPct > 0 && <span className="mt-1.5 block text-xs text-ink-mute">You will receive {naira(o.paidKobo * (1 - commissionPct / 100) / 100)} after {commissionPct}% commission.</span>}{o.paymentStatus === "PAID_OUT" && o.commissionKobo > 0 && <span className="mt-1.5 block text-xs text-ink-mute">You received {naira((o.paidKobo - o.commissionKobo) / 100)} after {naira(o.commissionKobo / 100)} commission.</span>}</div>
        <div className="text-right"><p className="display text-2xl font-semibold">{naira(o.finalTotal || o.totalEstimatedAmount)}</p><p className="text-xs text-ink-mute">{o.items.length} items · {o.fulfillmentType === "DISPATCH" ? "Dispatch" : "Pickup"}</p></div>
      </div>
      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <p className="flex items-center gap-2"><Phone size={14} className="text-ink-mute" /><a href={`tel:${o.customerPhone.replace(/\s/g, "")}`} className="font-semibold text-palm-600 hover:underline">{o.customerPhone || "No phone given"}</a></p>
        {o.fulfillmentType === "DISPATCH" && <p className="text-ink-soft">Deliver to: {o.deliveryAddress}</p>}
        {o.notes && <p className="text-ink-soft sm:col-span-2">Note: {o.notes}</p>}
        {o.status === "REJECTED" && <p className="text-danger sm:col-span-2">Declined: {o.rejectionReason}</p>}
      </div>
      <details className="mt-3 rounded-xl bg-ivory px-3.5 py-2.5 text-sm" open={o.status === "PENDING_VENDOR_ACCEPTANCE"}>
        <summary className="cursor-pointer font-semibold">Items to pack</summary>
        <ul className="mt-2 space-y-1.5">{o.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span className="min-w-0 truncate">{i.productName} <span className="text-ink-mute">· {i.quantityRequested}</span></span><span className="shrink-0 font-semibold">{naira(i.totalPrice)}</span></li>)}</ul>
      </details>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {o.status === "PENDING_VENDOR_ACCEPTANCE" && <button onClick={() => { setReason(""); setReject(o); }} disabled={!!busy} className="btn-danger btn-sm">Decline</button>}
        {(NEXT[o.status]?.(o) ?? []).map(([s, label]) => <button key={s} onClick={() => advance(o, s)} disabled={!!busy} className="btn-primary btn-sm">{busy === "updateOrderStatus" && <Spinner size={13} />} {label}</button>)}
        {CLOSED.includes(o.status) && <button onClick={() => act("hideOrder", { id: o.id })} disabled={!!busy} className="btn-ghost btn-sm"><Trash2 size={14} /> Remove</button>}
      </div>
    </article>
  );

  return (
    <>
      {actingVendorId && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-400 bg-gold-100 px-4 py-3 text-sm">
          <span>{state.user.role === "admin" ? <>You are managing <strong>{v.businessName}</strong> as an administrator.</> : <>You are testing the demo vendor <strong>{v.businessName}</strong>. You see only orders you placed, and its stock is read-only.</>}</span>
          <button onClick={() => setActingVendor(null)} className="btn-outline btn-sm">{state.user.role === "admin" ? "Stop managing" : "Exit demo"}</button>
        </div>
      )}
      <PageHeader eyebrow={`${v.city}, ${v.state}${v.status !== "ACTIVE" ? ` · ${v.status}` : ""}`} title={v.businessName} description="Accept shopping requests, keep customers updated and manage your stock and prices." />
      {v.status !== "ACTIVE" && <p className="mb-5 rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger">Your business is {v.status.toLowerCase()} and is hidden from shoppers. Contact an administrator.</p>}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Waiting for you" value={orders.filter((o) => o.status === "PENDING_VENDOR_ACCEPTANCE").length} tone="suya" />
        <Stat label="In progress" value={active.length} />
        <Stat label="Products listed" value={state.inventory.length} tone="ink" />
        <Stat label="Completed sales" value={naira(revenue)} tone="gold" />
      </div>
      <div role="tablist" className="glass my-6 flex gap-1 rounded-full p-1 sm:w-fit">{(["Orders", "Inventory", "Business"] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("min-h-9 flex-1 rounded-full px-5 py-2 text-sm font-semibold transition", tab === t ? "bg-white text-ink shadow-sm" : "text-ink-mute hover:text-ink")}>{t}</button>)}</div>

      {tab === "Orders" && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3">
          <p className="text-sm text-ink-soft"><strong className="text-ink">Testing?</strong> Create a sample dispatch order from your own household, already accepted and being packed.</p>
          <button onClick={() => act("createSampleOrder", {}, { success: "Sample order created. It is ready for you to assign a rider." })} disabled={!!busy} className="btn-outline btn-sm">{busy === "createSampleOrder" ? <Spinner size={13} /> : <FlaskConical size={14} />} Create sample order</button>
        </div>
      )}
      {tab === "Orders" && (!orders.length ? <Empty icon={<ChefHat size={22} />} title="No orders yet" body="Shopping requests from households appear here as soon as they are sent." /> : (
        <div className="space-y-8">
          {active.length > 0 && <section><h2 className="mb-3 text-xl font-semibold">Open orders</h2><div className="space-y-4">{active.map(orderCard)}</div></section>}
          {closed.length > 0 && <section><div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-semibold">Closed</h2><button onClick={() => act("clearCompletedOrders", {}, { success: "Closed orders cleared from your dashboard." })} disabled={!!busy} className="btn-ghost btn-sm">Clear all closed</button></div><div className="space-y-4">{closed.map(orderCard)}</div></section>}
        </div>
      ))}

      {tab === "Inventory" && (
        <>
          <div className="mb-4 flex flex-wrap justify-end gap-2">
            <button onClick={() => { setCsv(""); setCsvResult(null); setCsvOpen(true); }} className="btn-outline"><Upload size={16} /> Bulk upload (CSV)</button>
            <button onClick={() => setItem({ category: INV_CATEGORIES[0], unit: "kg", stockQuantity: 50, minimumOrderQuantity: 1, available: true })} className="btn-primary"><Plus size={16} /> Add product</button>
          </div>
          {!state.inventory.length ? <Empty title="No products listed" body="Add what you sell with your prices. Shoppers are matched to you by product name, so use plain names like “Rice” or “Palm Oil”." /> : (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-line bg-ivory text-xs uppercase tracking-wider text-ink-mute"><tr><th className="px-4 py-3 font-bold">Product</th><th className="px-4 py-3 font-bold">Category</th><th className="px-4 py-3 text-right font-bold">Price</th><th className="px-4 py-3 text-right font-bold">Stock</th><th className="px-4 py-3 font-bold">Status</th><th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody className="divide-y divide-line">
                  {state.inventory.map((i) => (
                    <tr key={i.id}>
                      <td className="px-4 py-3 font-semibold">{i.productName}</td><td className="px-4 py-3 text-ink-soft">{i.category}</td>
                      <td className="px-4 py-3 text-right">{naira(i.price)}<span className="text-ink-mute">/{i.unit}</span></td><td className="px-4 py-3 text-right">{i.stockQuantity}</td>
                      <td className="px-4 py-3"><span className={cx("badge", i.available && i.stockQuantity > 0 ? "bg-palm-100 text-palm-700" : "bg-sand text-ink-mute")}>{i.available && i.stockQuantity > 0 ? "Available" : "Hidden"}</span></td>
                      <td className="px-4 py-3 text-right"><button onClick={() => setItem(i)} className="rounded-lg p-2 text-ink-mute hover:bg-sand hover:text-ink" aria-label={`Edit ${i.productName}`}><Pencil size={15} /></button><button onClick={() => setDel(i)} className="rounded-lg p-2 text-ink-mute hover:bg-danger-soft hover:text-danger" aria-label={`Delete ${i.productName}`}><Trash2 size={15} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === "Business" && (
        <div className="card max-w-3xl p-5 sm:p-6">
          <BusinessForm f={formBiz} set={setBiz} />
          <button onClick={() => act("updateVendor", formBiz, { success: "Business details saved." })} disabled={!!busy || !bizValid(formBiz)} className="btn-primary mt-6">{busy === "updateVendor" && <Spinner />} Save business details</button>
        </div>
      )}

      <Modal open={!!item} onClose={() => setItem(null)} title={item?.id ? "Edit product" : "Add product"} footer={<><button onClick={() => setItem(null)} className="btn-ghost">Cancel</button><button onClick={saveItem} disabled={!!busy || !item?.productName?.trim() || !(Number(item?.price) > 0)} className="btn-primary">{busy === "saveInventoryItem" && <Spinner />} Save product</button></>}>
        {item && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Product name" hint="Use the plain name shoppers know, e.g. Rice, Beans, Palm Oil."><input className="input" value={item.productName ?? ""} onChange={(e) => setItem({ ...item, productName: e.target.value })} maxLength={120} /></Field></div>
            <Field label="Category"><select className="input" value={item.category} onChange={(e) => setItem({ ...item, category: e.target.value })}>{[...new Set([...INV_CATEGORIES, item.category ?? ""])].filter(Boolean).map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Unit"><select className="input" value={item.unit} onChange={(e) => setItem({ ...item, unit: e.target.value })}>{[...new Set([...UNITS, item.unit ?? "kg"])].map((u) => <option key={u}>{u}</option>)}</select></Field>
            <Field label="Price per unit (₦)"><input className="input" inputMode="decimal" value={item.price ?? ""} onChange={(e) => setItem({ ...item, price: e.target.value.replace(/[^\d.]/g, "") as unknown as number })} /></Field>
            <Field label="Stock quantity"><input className="input" type="number" min={0} value={item.stockQuantity ?? 0} onChange={(e) => setItem({ ...item, stockQuantity: Number(e.target.value) })} /></Field>
            <div className="sm:col-span-2"><Field label="Description (optional)"><input className="input" value={item.description ?? ""} onChange={(e) => setItem({ ...item, description: e.target.value })} maxLength={300} /></Field></div>
            <label className="flex items-center gap-2.5 text-sm sm:col-span-2"><input type="checkbox" checked={item.available ?? true} onChange={(e) => setItem({ ...item, available: e.target.checked })} className="h-4 w-4 accent-palm-600" /> Show this product to shoppers</label>
          </div>
        )}
      </Modal>

      <Modal open={!!del} onClose={() => setDel(null)} title="Delete product?" footer={<><button onClick={() => setDel(null)} className="btn-ghost">Cancel</button><button onClick={async () => { const i = del!; setDel(null); await act("deleteInventoryItem", { id: i.id }, { success: `${i.productName} deleted.` }); }} className="btn-danger">Delete</button></>}>
        <p className="text-sm text-ink-soft">{del?.productName} will be removed from your stock list and shoppers will no longer be matched to it.</p>
      </Modal>

      <Modal open={csvOpen} onClose={() => setCsvOpen(false)} wide title="Bulk upload stock" subtitle="Columns: product, category, unit, price, stock, min order, available, description"
        footer={csvResult ? <button onClick={() => setCsvOpen(false)} className="btn-primary">Done</button> : <><button onClick={() => setCsvOpen(false)} className="btn-ghost">Cancel</button><button onClick={upload} disabled={!!busy || !csv.trim()} className="btn-primary">{busy === "uploadInventoryCsv" && <Spinner />} Upload</button></>}>
        {csvResult ? (
          <div className="space-y-3 text-sm">
            <p className="rounded-xl bg-palm-50 px-4 py-3 font-semibold text-palm-800">{csvResult.validRows} of {csvResult.totalRows} rows imported.</p>
            {csvResult.errors.length > 0 && <div><p className="font-bold text-danger">{csvResult.errors.length} row{csvResult.errors.length === 1 ? "" : "s"} skipped</p><ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft">{csvResult.errors.slice(0, 20).map((e) => <li key={e}>{e}</li>)}</ul></div>}
            {csvResult.warnings.length > 0 && <ul className="list-disc space-y-1 pl-5 text-ink-mute">{csvResult.warnings.slice(0, 10).map((e) => <li key={e}>{e}</li>)}</ul>}
          </div>
        ) : (
          <div className="space-y-4">
            <input type="file" accept=".csv,text/csv,text/plain" onChange={(e) => onFile(e.target.files?.[0])} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-palm-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" aria-label="CSV file" />
            <Field label="Or paste CSV here"><textarea className="input min-h-40 font-mono text-xs" value={csv} onChange={(e) => setCsv(e.target.value)} placeholder={CSV_SAMPLE} /></Field>
            <button type="button" onClick={() => setCsv(CSV_SAMPLE)} className="text-xs font-semibold text-palm-600 hover:underline">Fill with an example</button>
          </div>
        )}
      </Modal>

      <Modal open={!!reject} onClose={() => setReject(null)} title="Decline this order?" subtitle={reject ? orderNo(reject.id) : undefined} footer={<><button onClick={() => setReject(null)} className="btn-ghost">Cancel</button><button onClick={async () => { const o = reject!; setReject(null); await act("updateOrderStatus", { id: o.id, status: "REJECTED", reason }, { success: "Order declined. The customer has been notified." }); }} className="btn-danger">Decline order</button></>}>
        <Field label="Reason shown to the customer" hint="Leave empty to say “Items unavailable”."><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} /></Field>
      </Modal>

      <Modal open={!!dispatch} onClose={() => setDispatch(null)} title="Assign a rider" subtitle={dispatch ? `${orderNo(dispatch.order.id)} · ${dispatch.order.householdName}` : undefined}
        footer={<><button onClick={() => setDispatch(null)} className="btn-ghost">Cancel</button><button disabled={!dispatch?.name.trim() || !dispatch?.phone.trim()} onClick={async () => { const d = dispatch!; setDispatch(null); await act("updateOrderStatus", { id: d.order.id, status: d.status, dispatchName: d.name, dispatchPhone: d.phone, dispatchReference: d.ref }, { success: `${orderNo(d.order.id)}: ${STATUS_LABEL[d.status]}. The customer has the rider's details.` }); }} className="btn-primary">{dispatch?.status === "OUT_FOR_DELIVERY" ? "Send out for delivery" : "Mark ready for dispatch"}</button></>}>
        {dispatch && (() => {
          const own = ownRiders(v.businessName, v.phone);
          const list = dispatch.mode === "own" ? own : COURIERS;
          const pick = (r: { name: string; phone: string; prefix: string }, mode: "own" | "courier") => setDispatch({ ...dispatch, mode, name: r.name, phone: r.phone, ref: `${r.prefix}-${shortNo(dispatch.order.id)}` });
          return (
            <div className="space-y-4">
              {dispatch.order.deliveryAddress && <p className="rounded-xl bg-ivory p-3 text-sm"><span className="eyebrow block">Deliver to</span>{dispatch.order.deliveryAddress}</p>}
              <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Delivery method">
                <button role="tab" aria-selected={dispatch.mode === "own"} onClick={() => pick(own[0], "own")} className={cx("flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition", dispatch.mode === "own" ? "border-palm-600 bg-palm-50 text-palm-800" : "border-line bg-white")}><Bike size={16} /> Own bike or rider</button>
                <button role="tab" aria-selected={dispatch.mode === "courier"} onClick={() => pick(COURIERS[0], "courier")} className={cx("flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition", dispatch.mode === "courier" ? "border-palm-600 bg-palm-50 text-palm-800" : "border-line bg-white")}><Truck size={16} /> Courier partner</button>
              </div>
              <p className="text-xs text-ink-mute">{dispatch.mode === "own" ? "In-house delivery with your own store motorcycle or staff. No courier fees." : "Hand the order to a courier company. Their rider's details go to the customer."}</p>
              <div className="flex flex-wrap gap-2">{list.map((r) => <button key={r.label} type="button" aria-pressed={dispatch.name === r.name} onClick={() => pick(r, dispatch.mode)} className={cx("chip", dispatch.name === r.name && "chip-on")}>{r.label}</button>)}</div>
              <Field label="Rider name"><input className="input" value={dispatch.name} onChange={(e) => setDispatch({ ...dispatch, name: e.target.value })} maxLength={120} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Rider phone"><input className="input" type="tel" value={dispatch.phone} onChange={(e) => setDispatch({ ...dispatch, phone: e.target.value })} maxLength={30} /></Field>
                <Field label="Dispatch reference"><input className="input" value={dispatch.ref} onChange={(e) => setDispatch({ ...dispatch, ref: e.target.value })} maxLength={60} /></Field>
              </div>
            </div>
          );
        })()}
      </Modal>
    </>
  );
}
