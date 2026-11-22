"use client";
import { Check, MapPin, Phone, ShieldCheck, Store, Trash2, Truck, Wallet as WalletIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/store";
import { cx, Empty, Modal, PageHeader, Spinner, When } from "@/components/ui";
import { naira } from "@/lib/engine/shopping";
import { CLOSED, orderNo, STATUS_LABEL, STATUS_TONE, stepsFor } from "@/lib/orders";
import type { Order } from "@/lib/types";

function Timeline({ order }: { order: Order }) {
  const steps = stepsFor(order.fulfillmentType);
  const cur = order.status === "DELIVERED" ? steps.length - 1 : steps.indexOf(order.status);
  if (order.status === "REJECTED" || order.status === "CANCELLED") return null;
  return (
    <ol className="mt-4 flex items-start" aria-label="Order progress">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center text-center">
          <div className="flex w-full items-center">
            <span className={cx("h-0.5 flex-1", i === 0 ? "bg-transparent" : i <= cur ? "bg-palm-600" : "bg-line")} />
            <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold", i < cur ? "bg-palm-600 text-white" : i === cur ? "bg-palm-100 text-palm-700 ring-2 ring-palm-600" : "bg-sand text-ink-mute")}>{i < cur ? <Check size={12} /> : i + 1}</span>
            <span className={cx("h-0.5 flex-1", i === steps.length - 1 ? "bg-transparent" : i < cur ? "bg-palm-600" : "bg-line")} />
          </div>
          <span className={cx("mt-1.5 hidden px-1 text-[11px] leading-tight sm:block", i === cur ? "font-bold text-ink" : "text-ink-mute")}>{STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}

export default function OrdersPage() {
  const { state, act, busy } = useApp();
  const [check, setCheck] = useState<{ order: Order; changes: string[] } | null>(null);
  const [cancel, setCancel] = useState<Order | null>(null);
  const [pay, setPay] = useState<Order | null>(null);
  const active = state.orders.filter((o) => !CLOSED.includes(o.status));
  const past = state.orders.filter((o) => CLOSED.includes(o.status));

  const revalidate = async (o: Order) => {
    const r = await act<{ changes: string[] }>("revalidateOrder", { id: o.id });
    if (r.ok) setCheck({ order: o, changes: r.data?.changes ?? [] });
  };

  const card = (o: Order) => (
    <article key={o.id} className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{orderNo(o.id)} · <When iso={o.createdAt} /></p>
          <h3 className="mt-1 text-lg font-semibold">{o.vendorBusinessName}</h3>
          <span className={cx("badge mt-1.5", STATUS_TONE[o.status])}>{STATUS_LABEL[o.status] ?? o.status}</span>
          {o.paymentStatus !== "UNPAID" && <span className={cx("badge ml-1.5 mt-1.5", o.paymentStatus === "REFUNDED" ? "bg-sand text-ink-soft" : "bg-lime-100 text-palm-800")}>{o.paymentStatus === "PAID" ? "Paid · held" : o.paymentStatus === "PAID_OUT" ? "Paid" : "Refunded"}</span>}
        </div>
        <div className="text-right"><p className="display text-2xl font-semibold">{naira(o.finalTotal || o.totalEstimatedAmount)}</p><p className="text-xs text-ink-mute">{o.items.length} items · {o.fulfillmentType === "DISPATCH" ? "Dispatch" : "Pickup"}</p></div>
      </div>
      <Timeline order={o} />
      {o.status === "REJECTED" && <p className="mt-3 rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm text-danger">Declined: {o.rejectionReason ?? "Items unavailable"}</p>}
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-ink-mute" /><div><dt className="eyebrow">{o.fulfillmentType === "DISPATCH" ? "Deliver to" : "Pickup at"}</dt><dd>{o.fulfillmentType === "DISPATCH" ? o.deliveryAddress : o.pickupLocation}</dd></div></div>
        <div className="flex gap-2"><Phone size={15} className="mt-0.5 shrink-0 text-ink-mute" /><div><dt className="eyebrow">Vendor</dt><dd><a href={`tel:${o.vendorPhone.replace(/\s/g, "")}`} className="font-semibold text-palm-600 hover:underline">{o.vendorPhone}</a></dd></div></div>
        {o.fulfillmentType === "DISPATCH" && (o.dispatchName || o.dispatchReference) && <div className="flex gap-2 sm:col-span-2"><Truck size={15} className="mt-0.5 shrink-0 text-ink-mute" /><div><dt className="eyebrow">Dispatch</dt><dd>{[o.dispatchName, o.dispatchPhone, o.dispatchReference && `Ref ${o.dispatchReference}`].filter(Boolean).join(" · ")}</dd></div></div>}
      </dl>
      <details className="mt-4 rounded-xl bg-ivory px-3.5 py-2.5 text-sm">
        <summary className="cursor-pointer font-semibold">Items in this order</summary>
        <ul className="mt-2 space-y-1.5">{o.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span className="min-w-0 truncate">{i.productName} <span className="text-ink-mute">· {i.quantityRequested}</span></span><span className="shrink-0 font-semibold">{naira(i.totalPrice)}</span></li>)}</ul>
        {o.notes && <p className="mt-2 border-t border-line pt-2 text-xs text-ink-mute">Your note: {o.notes}</p>}
      </details>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {o.paymentStatus === "UNPAID" && !CLOSED.includes(o.status) && o.status !== "PENDING_VENDOR_ACCEPTANCE" && !o.isDemo && (
          <button onClick={() => setPay(o)} disabled={!!busy} className="btn-accent btn-sm"><WalletIcon size={14} /> Pay {naira(o.finalTotal || o.totalEstimatedAmount)} from wallet</button>
        )}
        {!CLOSED.includes(o.status) && <button onClick={() => revalidate(o)} disabled={!!busy} className="btn-outline btn-sm">{busy === "revalidateOrder" ? <Spinner size={13} /> : <ShieldCheck size={14} />} Check prices &amp; stock</button>}
        {o.status === "PENDING_VENDOR_ACCEPTANCE" && <button onClick={() => setCancel(o)} disabled={!!busy} className="btn-danger btn-sm">Cancel order</button>}
        {CLOSED.includes(o.status) && <button onClick={() => act("deleteOrder", { id: o.id }, { success: "Order removed." })} disabled={!!busy} className="btn-ghost btn-sm"><Trash2 size={14} /> Remove</button>}
      </div>
    </article>
  );

  return (
    <>
      <PageHeader eyebrow="Market" title="My orders" description="Track shopping requests you have sent to vendors." actions={<Link href="/marketplace" className="btn-primary"><Store size={16} /> Find vendors</Link>} />
      {!state.orders.length ? <Empty icon={<Truck size={22} />} title="No orders yet" body="Send your shopping list to a vendor from the marketplace and track it here." action={<Link href="/marketplace" className="btn-primary">Open marketplace</Link>} /> : (
        <div className="space-y-8">
          {active.length > 0 && <section><h2 className="mb-3 text-xl font-semibold">In progress</h2><div className="space-y-4">{active.map(card)}</div></section>}
          {past.length > 0 && <section><h2 className="mb-3 text-xl font-semibold">Past orders</h2><div className="space-y-4">{past.map(card)}</div></section>}
        </div>
      )}
      <Modal open={!!check} onClose={() => setCheck(null)} title="Price and stock check" subtitle={check ? orderNo(check.order.id) : undefined} footer={<button onClick={() => setCheck(null)} className="btn-primary">Close</button>}>
        {check && (check.changes.length ? <ul className="space-y-2 text-sm">{check.changes.map((c) => <li key={c} className="rounded-xl bg-suya-50 px-3.5 py-2.5 text-suya-700">{c}</li>)}</ul> : <p className="flex items-center gap-2 text-sm text-palm-700"><Check size={16} /> Prices and stock are unchanged since you ordered.</p>)}
      </Modal>
      <Modal open={!!pay} onClose={() => setPay(null)} title="Pay from your wallet?" subtitle={pay ? `${orderNo(pay.id)} · ${pay.vendorBusinessName}` : undefined}
        footer={<><button onClick={() => setPay(null)} className="btn-ghost">Not now</button>{pay && state.wallet.balanceKobo >= Math.round((pay.finalTotal || pay.totalEstimatedAmount) * 100)
          ? <button onClick={async () => { const o = pay; setPay(null); await act("payOrder", { id: o.id }, { success: "Paid. The vendor has been told and the money is held until your order is completed." }); }} className="btn-primary">Pay {naira(pay.finalTotal || pay.totalEstimatedAmount)}</button>
          : <Link href="/wallet" className="btn-primary">Top up wallet</Link>}</>}>
        {pay && (
          <div className="space-y-3 text-sm">
            <dl className="rounded-2xl bg-sand/60 p-4">
              <div className="flex justify-between"><dt className="text-ink-soft">Order total</dt><dd className="font-bold">{naira(pay.finalTotal || pay.totalEstimatedAmount)}</dd></div>
              <div className="mt-1.5 flex justify-between"><dt className="text-ink-soft">Wallet balance</dt><dd className="font-bold">{naira(state.wallet.balanceKobo / 100)}</dd></div>
            </dl>
            {state.wallet.balanceKobo < Math.round((pay.finalTotal || pay.totalEstimatedAmount) * 100)
              ? <p className="rounded-2xl bg-suya-50 p-3 text-suya-700">Your balance is {naira(((pay.finalTotal || pay.totalEstimatedAmount) * 100 - state.wallet.balanceKobo) / 100)} short. Top up your wallet, then come back to pay.</p>
              : <p className="leading-relaxed text-ink-soft">The money leaves your wallet now and is held safely. It is released to the vendor when the order is completed, and returned to you in full if the vendor declines it.</p>}
          </div>
        )}
      </Modal>
      <Modal open={!!cancel} onClose={() => setCancel(null)} title="Cancel this order?" footer={<><button onClick={() => setCancel(null)} className="btn-ghost">Keep order</button><button onClick={async () => { const o = cancel!; setCancel(null); await act("cancelOrder", { id: o.id }, { success: "Order cancelled." }); }} className="btn-danger">Cancel order</button></>}>
        <p className="text-sm leading-relaxed text-ink-soft">{cancel && `${orderNo(cancel.id)} to ${cancel.vendorBusinessName} will be cancelled. The vendor has not accepted it yet, so nothing has been prepared.`}</p>
      </Modal>
    </>
  );
}
