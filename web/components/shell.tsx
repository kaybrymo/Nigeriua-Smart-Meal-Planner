"use client";
import { Bell, BookOpen, CalendarDays, ChefHat, History, Home, LogOut, Menu, Refrigerator, Settings2, ShieldCheck, ShoppingBasket, Store, Truck, Tv, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { logoutAction } from "@/app/(auth)/actions";
import { useApp } from "./store";
import { cx, Logo } from "./ui";

type Item = { href: string; label: string; icon: typeof Home };
const PLAN: Item[] = [
  { href: "/home", label: "Today", icon: Home },
  { href: "/plan", label: "Weekly plan", icon: CalendarDays },
  { href: "/pantry", label: "My kitchen", icon: Refrigerator },
  { href: "/shopping", label: "Shopping list", icon: ShoppingBasket },
];
const DISCOVER: Item[] = [
  { href: "/explore", label: "Food explorer", icon: BookOpen },
  { href: "/tv", label: "Kitchen TV", icon: Tv },
  { href: "/history", label: "Meal history", icon: History },
];
const MARKET: Item[] = [
  { href: "/marketplace", label: "Vendor marketplace", icon: Store },
  { href: "/orders", label: "My orders", icon: Truck },
  { href: "/vendor", label: "Vendor dashboard", icon: ChefHat },
];
const MOBILE: Item[] = [PLAN[0], PLAN[1], PLAN[2], PLAN[3]];

function NavLink({ item, active, badge, onClick }: { item: Item; active: boolean; badge?: number; onClick?: () => void }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} onClick={onClick} aria-current={active ? "page" : undefined}
      className={cx("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
        active ? "bg-palm-600 text-white shadow-sm" : "text-ink-soft hover:bg-sand hover:text-ink")}>
      <Icon size={18} className={active ? "" : "text-ink-mute group-hover:text-palm-600"} />
      <span className="flex-1">{item.label}</span>
      {!!badge && <span className={cx("rounded-full px-1.5 text-[11px] font-bold", active ? "bg-white/25" : "bg-suya-600 text-white")}>{badge > 99 ? "99+" : badge}</span>}
    </Link>
  );
}

function NavBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { state } = useApp();
  const unread = state.notifications.filter((n) => !n.isRead).length;
  const openOrders = state.orders.filter((o) => !["DELIVERED", "COMPLETED", "REJECTED", "CANCELLED"].includes(o.status)).length;
  const vendorPending = state.vendorOrders.filter((o) => o.status === "PENDING_VENDOR_ACCEPTANCE").length;
  const is = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const group = (title: string, items: Item[], badges: Record<string, number> = {}) => (
    <div>
      <p className="eyebrow mb-1.5 px-3">{title}</p>
      <div className="space-y-0.5">{items.map((i) => <NavLink key={i.href} item={i} active={is(i.href)} badge={badges[i.href]} onClick={onNavigate} />)}</div>
    </div>
  );
  return (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5" aria-label="Main">
      {group("Plan", PLAN)}
      {group("Discover", DISCOVER)}
      {group("Market", MARKET, { "/orders": openOrders, "/vendor": vendorPending })}
      {group("Account", [
        { href: "/notifications", label: "Notifications", icon: Bell },
        { href: "/profile", label: "Profile & preferences", icon: UserRound },
        ...(state.user.role === "admin" ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }, { href: "/admin/config", label: "System status", icon: Settings2 }] : []),
      ], { "/notifications": unread })}
    </nav>
  );
}

function UserCard() {
  const { state } = useApp();
  const initials = state.user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="border-t border-line p-3">
      <div className="flex items-center gap-3 rounded-xl bg-sand px-3 py-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-palm-600 text-xs font-bold text-white">{initials}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{state.user.name}</p>
          <p className="truncate text-xs text-ink-mute">{state.household?.name ?? state.user.email}</p>
        </div>
        <form action={logoutAction}>
          <button className="rounded-lg p-2 text-ink-mute hover:bg-white hover:text-danger" aria-label="Sign out" title="Sign out"><LogOut size={16} /></button>
        </form>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const unread = state.notifications.filter((n) => !n.isRead).length;
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-dvh lg:pl-[272px]">
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-line bg-white lg:flex">
        <div className="border-b border-line px-5 py-4"><Link href="/home"><Logo /></Link></div>
        <NavBody />
        <UserCard />
      </aside>

      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/home"><Logo size={32} /></Link>
        <div className="flex items-center gap-1">
          <Link href="/notifications" className="relative rounded-xl p-2.5 text-ink-soft hover:bg-sand" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
            <Bell size={20} />
            {!!unread && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-suya-600 ring-2 ring-white" />}
          </Link>
          <button onClick={() => setOpen(true)} className="rounded-xl p-2.5 text-ink-soft hover:bg-sand" aria-label="Open menu"><Menu size={20} /></button>
        </div>
      </header>

      {open && (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <div className="anim-fade absolute inset-0 bg-palm-900/50" onClick={() => setOpen(false)} />
          <div className="anim-pop absolute inset-y-0 right-0 flex w-[86%] max-w-[320px] flex-col bg-white shadow-pop">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="display text-lg font-semibold">Menu</span>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-ink-soft hover:bg-sand" aria-label="Close menu"><X size={18} /></button>
            </div>
            <NavBody onNavigate={() => setOpen(false)} />
            <UserCard />
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1180px] px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">{children}</main>

      <nav className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Quick">
        {MOBILE.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cx("flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold", active ? "text-palm-600" : "text-ink-mute")}>
              <span className={cx("grid h-8 w-14 place-items-center rounded-full transition", active && "bg-palm-100")}><Icon size={19} /></span>
              {label.replace("Weekly plan", "Plan").replace("My kitchen", "Kitchen").replace("Shopping list", "Shopping")}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
