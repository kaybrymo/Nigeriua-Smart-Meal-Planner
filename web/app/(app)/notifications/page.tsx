"use client";
import { Bell, CheckCheck, Phone, Trash2, Truck } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/components/store";
import { cx, Empty, PageHeader, When } from "@/components/ui";
import { STATUS_LABEL, STATUS_TONE } from "@/lib/orders";

export default function NotificationsPage() {
  const { state, act, busy } = useApp();
  const list = state.notifications;
  const unread = list.filter((n) => !n.isRead).length;
  return (
    <>
      <PageHeader eyebrow="Account" title="Notifications" description={unread ? `${unread} unread` : "You're all caught up."}
        actions={list.length ? <>
          <button onClick={() => act("clearNotifications", {}, { success: "Read notifications cleared." })} disabled={!!busy || unread === list.length} className="btn-ghost"><Trash2 size={16} /> Clear read</button>
          <button onClick={() => act("markAllNotificationsRead")} disabled={!!busy || !unread} className="btn-outline"><CheckCheck size={16} /> Mark all read</button>
        </> : undefined} />
      {!list.length ? <Empty icon={<Bell size={22} />} title="No notifications yet" body={state.features.market ? "Order updates from vendors and messages about your plan appear here." : "Messages about your plan appear here."} /> : (
        <ul className="space-y-3">
          {list.map((n) => (
            <li key={n.id} className={cx("card flex gap-4 p-4", !n.isRead && "border-palm-200 bg-palm-50/50")}>
              <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-xl", n.type === "SYSTEM" ? "bg-gold-100 text-gold-600" : "bg-palm-100 text-palm-700")}>{n.type === "SYSTEM" ? <Bell size={18} /> : <Truck size={18} />}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{n.title}</p>
                  {n.orderStatus && <span className={cx("badge", STATUS_TONE[n.orderStatus])}>{STATUS_LABEL[n.orderStatus] ?? n.orderStatus}</span>}
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-suya-600" aria-label="Unread" />}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{n.message}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-mute">
                  <span><When iso={n.createdAt} /></span>
                  {n.dispatchPhone && <a href={`tel:${n.dispatchPhone.replace(/\s/g, "")}`} className="flex items-center gap-1 font-semibold text-palm-600 hover:underline"><Phone size={12} /> Rider {n.dispatchPhone}</a>}
                  {n.relatedOrderId && state.features.market && <Link href={n.type === "REQUEST" ? "/vendor" : "/orders"} className="font-semibold text-palm-600 hover:underline">View order</Link>}
                  {!n.isRead && <button onClick={() => act("markNotificationRead", { id: n.id })} className="font-semibold text-ink-soft hover:underline">Mark read</button>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
