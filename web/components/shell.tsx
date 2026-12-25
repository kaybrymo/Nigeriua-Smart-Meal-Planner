"use client";
import { ClipboardCheck, Globe, CloudOff, Compass, RefreshCw, Search, Sparkles, Bell, BookOpen, CalendarDays, ChefHat, History, Home, LogOut, Menu, Refrigerator, Settings2, ShieldCheck, ShoppingBasket, Store, Truck, Tv, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { logoutAction } from "@/app/(auth)/actions";
import { startTour } from "@/lib/install";
import { forgetEverything } from "@/lib/offline";
import { AppTour } from "./app-tour";
import { CookAlertWatcher } from "./cook-alerts";
import { FoodSearchWindow, openFoodSearch } from "./food-search-open";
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
/** Pages that belong to the market. While the administrator has the market switched off they send people to Today. */
export const MARKET_PATHS = ["/marketplace", "/orders", "/vendor"];
const isMarketPath = (path: string) => MARKET_PATHS.some((p) => path === p || path.startsWith(p + "/"));

// Bottom bar on phones: two links, the kitchen as the centre action, two links.
const MOBILE_LEFT: Item[] = [{ href: "/home", label: "Today", icon: Home }, { href: "/explore", label: "Explore", icon: Search }];
const MOBILE_RIGHT: Item[] = [{ href: "/plan", label: "Plan", icon: CalendarDays }, { href: "/shopping", label: "Shop", icon: ShoppingBasket }];

function NavLink({ item, active, badge, onClick }: { item: Item; active: boolean; badge?: number; onClick?: () => void }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} onClick={onClick} data-tour={item.href === "/profile" ? "more" : item.href} aria-current={active ? "page" : undefined}
      className={cx("group flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition",
        active ? "bg-palm-600 text-white" : "text-ink-soft hover:bg-sand hover:text-ink")}>
      <Icon size={18} className={active ? "text-lime-400" : "text-ink-mute group-hover:text-palm-600"} />
      <span className="flex-1">{item.label}</span>
      {!!badge && <span className={cx("rounded-full px-1.5 text-[11px] font-bold", active ? "bg-lime-400 text-palm-900" : "bg-suya-600 text-white")}>{badge > 99 ? "99+" : badge}</span>}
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
      <p className="eyebrow mb-1.5 px-4">{title}</p>
      <div className="space-y-0.5">{items.map((i) => <NavLink key={i.href} item={i} active={is(i.href)} badge={badges[i.href]} onClick={onNavigate} />)}</div>
    </div>
  );
  return (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5" aria-label="Main">
      {group("Plan", PLAN)}
      {group("Discover", DISCOVER)}
      {state.features.market && group("Market", MARKET, { "/orders": openOrders, "/vendor": vendorPending })}
      {group("Account", [
        { href: "/notifications", label: "Notifications", icon: Bell },
        { href: "/profile", label: "Profile & preferences", icon: UserRound },
        ...(state.user.role === "admin" ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }, { href: "/admin/dishes", label: "Dish check", icon: ClipboardCheck }, { href: "/admin/new-dishes", label: "New dishes", icon: Globe }, { href: "/admin/config", label: "System status", icon: Settings2 }] : []),
      ], { "/notifications": unread })}
      <button type="button" onClick={() => { onNavigate?.(); startTour(); }} className="-mt-5 flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm font-semibold text-ink-soft transition hover:bg-sand hover:text-ink">
        <Compass size={18} className="text-ink-mute" /> Take the tour
      </button>
    </nav>
  );
}

/** Says when the app is showing what was saved on the phone, and how many offline changes are waiting to sync. */
function OfflineBar() {
  const { online, pending, syncing } = useApp();
  if (online && !pending) return null;
  const waiting = pending ? ` ${pending === 1 ? "1 change is" : `${pending} changes are`} waiting to sync.` : "";
  return (
    <div role="status" className={cx("no-print mb-4 flex items-start gap-3 rounded-2xl px-4 py-3 text-sm font-medium", online ? "bg-lime-100 text-palm-800" : "bg-sand text-ink")}>
      {online ? <RefreshCw size={17} className={cx("mt-0.5 shrink-0", syncing && "animate-spin")} /> : <CloudOff size={17} className="mt-0.5 shrink-0" />}
      <p>{online
        ? `Back online. Syncing your changes…${waiting}`
        : `You're offline, showing what was last saved. Keep ticking things off; changes sync when you're back online.${waiting}`}</p>
    </div>
  );
}

function UserCard() {
  const { state } = useApp();
  const initials = state.user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="p-3">
      <div className="flex items-center gap-3 rounded-full bg-sand py-2 pl-2 pr-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-palm-600 text-xs font-bold text-white">{initials}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{state.user.name}</p>
          <p className="truncate text-xs text-ink-mute">{state.household?.name ?? state.user.email}</p>
        </div>
        <form action={logoutAction} onSubmit={forgetEverything}>
          <button className="rounded-lg p-2 text-ink-mute hover:bg-surface hover:text-danger" aria-label="Sign out" title="Sign out"><LogOut size={16} /></button>
        </form>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const marketOff = !state.features.market && isMarketPath(pathname);
  useEffect(() => { if (marketOff) router.replace("/home"); }, [marketOff, router]);
  const unread = state.notifications.filter((n) => !n.isRead).length;
  useEffect(() => setOpen(false), [pathname]);
  const initials = state.user.name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  const tab = ({ href, label, icon: Icon }: Item) => {
    const active = pathname === href;
    return (
      <Link key={href} href={href} data-tour={href} aria-current={active ? "page" : undefined} aria-label={label}
        className={cx("flex h-11 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold transition", active ? "bg-palm-600 px-4 text-white" : "w-11 text-ink-soft hover:bg-sand")}>
        <Icon size={19} className={active ? "text-lime-400" : ""} />{active && label}
      </Link>
    );
  };

  return (
    <div className="min-h-dvh lg:pl-[284px] print:pl-0">
      <aside className="glass no-print fixed inset-y-3 left-3 z-30 hidden w-[260px] flex-col overflow-hidden rounded-[30px] shadow-card lg:flex">
        <div className="px-5 pb-1 pt-5"><Link href="/home"><Logo /></Link></div>
        <div className="px-3 pt-3">
          <button onClick={() => openFoodSearch()} data-tour="search" className="flex w-full items-center gap-2.5 rounded-2xl bg-surface/60 px-3 py-2.5 text-left text-sm text-ink-mute transition hover:bg-surface/90">
            <Search size={16} className="shrink-0 text-palm-600" /><span className="flex-1">How do I cook…</span>
            <kbd className="rounded-md border border-line bg-surface px-1.5 text-[11px] font-semibold">/</kbd>
          </button>
        </div>
        <NavBody />
        <UserCard />
      </aside>

      <header className="no-print flex items-center justify-between px-4 pt-4 lg:hidden">
        <Link href="/profile" className="flex min-w-0 items-center gap-2.5" aria-label="Profile and preferences">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-palm-600 text-xs font-bold text-lime-300">{initials}</span>
          <span className="min-w-0 leading-tight"><span className="block truncate text-sm font-semibold">{state.household?.name ?? state.user.name}</span><span className="block truncate text-[11px] text-ink-mute">Smart Meal Planner</span></span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
        <button onClick={() => openFoodSearch()} data-tour="search" className="grid h-11 w-11 place-items-center rounded-full glass text-ink shadow-card" aria-label="Search how to cook a food"><Search size={18} /></button>
        <button onClick={() => setOpen(true)} data-tour="more" className="relative grid h-11 w-11 place-items-center rounded-full glass text-ink shadow-card" aria-label={`Open menu${unread ? `, ${unread} unread notifications` : ""}`}>
          <Menu size={18} />
          {!!unread && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-suya-600 ring-2 ring-surface" />}
        </button>
        </div>
      </header>

      {open && (
        <div className="no-print fixed inset-0 z-40 lg:hidden">
          <div className="anim-fade absolute inset-0 bg-palm-900/35 backdrop-blur-md" onClick={() => setOpen(false)} />
          <div className="anim-pop glass-strong absolute inset-y-2 right-2 flex w-[86%] max-w-[320px] flex-col overflow-hidden rounded-[30px] shadow-pop">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="text-lg font-bold">Menu</span>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-ink-soft hover:bg-sand" aria-label="Close menu"><X size={18} /></button>
            </div>
            <NavBody onNavigate={() => setOpen(false)} />
            <UserCard />
          </div>
        </div>
      )}

      <main className="mx-auto w-full min-w-0 max-w-[1180px] overflow-x-clip px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10"><OfflineBar /><CookAlertWatcher /><FoodSearchWindow /><AppTour />{marketOff ? null : children}</main>

      <nav className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden" aria-label="Quick">
        <div className="glass-strong pointer-events-auto flex w-full max-w-[380px] items-center justify-between rounded-full p-1.5 shadow-pop">
          {MOBILE_LEFT.map(tab)}
          <Link href="/pantry" data-tour="/pantry" aria-current={pathname === "/pantry" ? "page" : undefined} aria-label="My kitchen and AI chef"
            className={cx("grid h-12 w-12 shrink-0 place-items-center rounded-full transition", pathname === "/pantry" ? "bg-lime-400 text-palm-900" : "bg-palm-700 text-lime-400 hover:bg-palm-800")}><Sparkles size={20} /></Link>
          {MOBILE_RIGHT.map(tab)}
        </div>
      </nav>
    </div>
  );
}
