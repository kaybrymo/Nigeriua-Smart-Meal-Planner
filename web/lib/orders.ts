export const STATUS_LABEL: Record<string, string> = {
  PENDING_VENDOR_ACCEPTANCE: "Waiting for vendor", ACCEPTED: "Accepted", PREPARING: "Being prepared", READY_FOR_PICKUP: "Ready for pickup",
  READY_FOR_DISPATCH: "Ready for dispatch", OUT_FOR_DELIVERY: "Out for delivery", DELIVERED: "Delivered", COMPLETED: "Completed",
  REJECTED: "Declined", CANCELLED: "Cancelled",
};
export const STATUS_TONE: Record<string, string> = {
  PENDING_VENDOR_ACCEPTANCE: "bg-gold-100 text-gold-600", ACCEPTED: "bg-palm-100 text-palm-700", PREPARING: "bg-palm-100 text-palm-700",
  READY_FOR_PICKUP: "bg-sky-100 text-sky-700", READY_FOR_DISPATCH: "bg-sky-100 text-sky-700", OUT_FOR_DELIVERY: "bg-suya-100 text-suya-700",
  DELIVERED: "bg-palm-600 text-white", COMPLETED: "bg-palm-600 text-white", REJECTED: "bg-danger-soft text-danger", CANCELLED: "bg-sand text-ink-mute",
};
export const CLOSED = ["DELIVERED", "COMPLETED", "REJECTED", "CANCELLED"];
export const orderNo = (id: string) => `ORD-${id.slice(-6).toUpperCase()}`;
export const stepsFor = (fulfillment: string) =>
  fulfillment === "DISPATCH"
    ? ["PENDING_VENDOR_ACCEPTANCE", "ACCEPTED", "PREPARING", "READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "COMPLETED"]
    : ["PENDING_VENDOR_ACCEPTANCE", "ACCEPTED", "PREPARING", "READY_FOR_PICKUP", "COMPLETED"];
export const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
