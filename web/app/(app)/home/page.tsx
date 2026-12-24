"use client";
import { ArrowRight, ArrowUpRight, Bell, BellRing, Check, ChefHat, MapPin, Plus, RefreshCw, Truck, Wallet as WalletIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { dayEntries, EmptyMealRow, MealPhotoCard, MealThumb, PERIOD_ORDER, todayIndex } from "@/components/meal-card";
import { CookAlertsOffer } from "@/components/cook-alerts";
import { FoodSearchBar } from "@/components/food-search-open";
import { InstallGuide } from "@/components/install-guide";
import { MealDetail, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { cx, Empty, PERIOD_STYLE, Spinner } from "@/components/ui";
import { avoidFrom, mealConflicts } from "@/lib/avoid";
import { analyzePantryMatch } from "@/lib/engine/recommendation";
import { naira } from "@/lib/engine/shopping";
import { DAY_NAMES } from "@/lib/types";

/** Circular progress, as on the reference dashboard. */
function Ring({ value, total, label }: { value: number; total: number; label: string }) {
  const r = 46, c = 2 * Math.PI * r;
  const pct = total ? Math.min(1, value / total) : 0;
  return (
    <div className="relative h-[124px] w-[124px] shrink-0" role="img" aria-label={`${value} of ${total} ${label}`}>
      <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
        <circle cx="56" cy="56" r={r} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="10" />
        <circle cx="56" cy="56" r={r} fill="none" stroke="var(--color-lime-400)" strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} className="transition-[stroke-dashoffset] duration-500" />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="text-[30px] font-bold leading-none text-white">{value}</span>
        <span className="mt-1 text-[11px] font-medium text-white/65">of {total} {label}</span>
      </div>
    </div>
  );
}

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs"><span className="font-medium text-white/70">{label}</span><span className="font-semibold text-white">{value} / {total}</span></div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/12"><div className="h-full rounded-full bg-lime-400 transition-all duration-500" style={{ width: `${total ? (value / total) * 100 : 0}%` }} /></div>
    </div>
  );
}

export default function HomePage() {
  const { state, held, catalog, act, busy } = useApp();
  const [open, setOpen] = useState<MealRef | null>(null);
  // Dates depend on the visitor's clock, so they are filled in after the page loads in the browser.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const day = now ? todayIndex() : 0;

  const byPeriod = (a: { mealPeriod: string }, b: { mealPeriod: string }) => PERIOD_ORDER.indexOf(a.mealPeriod) - PERIOD_ORDER.indexOf(b.mealPeriod);
  const today = state.slots.filter((s) => s.dayOfWeek === day).sort(byPeriod);
  const tomorrow = state.slots.filter((s) => s.dayOfWeek === (day + 1) % 7 && s.mealPeriod !== "DRINK").sort(byPeriod);
  const meals = state.slots.filter((s) => s.mealPeriod !== "DRINK");
  const cooked = (period?: string) => meals.filter((s) => s.isCompleted && (!period || s.mealPeriod === period)).length;
  const gaps = state.plan ? dayEntries(state.slots, held, day).filter((e) => !e.slot) : [];
  const upNext = today.find((s) => !s.isCompleted && s.mealPeriod !== "DRINK");
  const toBuy = state.shopping.filter((i) => !i.isPurchased);
  const bought = state.shopping.length - toBuy.length;
  const openOrders = state.orders.filter((o) => !["DELIVERED", "COMPLETED", "REJECTED", "CANCELLED"].includes(o.status));
  const unread = state.notifications.filter((n) => !n.isRead).length;
  const h = state.household;

  const cookNow = useMemo(() => {
    if (!state.pantry.some((p) => p.isAvailable)) return [];
    const avoid = avoidFrom(state.preferences);
    return catalog.meals.filter((m) => m.isActive && !mealConflicts(avoid, m, catalog).length)
      .map((m) => ({ meal: m, match: analyzePantryMatch(m.name, m.category, m.ingredients, state.pantry) }))
      .filter((x) => x.match.canCookNow && x.match.matchPercentage >= 50)
      .sort((a, b) => b.match.matchPercentage - a.match.matchPercentage);
  }, [catalog, state.pantry, state.preferences]);

  const hour = now?.getHours() ?? 12;
  const greeting = !now ? "Welcome" : hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
  const first = state.user.name.split(" ")[0];
  const segments = 8;
  const filled = state.shopping.length ? Math.round((bought / state.shopping.length) * segments) : 0;

  return (
    <>
      <header className="mb-5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          {h && <p className="flex items-center gap-1 text-xs font-medium text-ink-mute"><MapPin size={12} /> {h.city}, {h.state}</p>}
          <h1 className="serif truncate text-[30px] font-medium leading-tight sm:text-[36px]">{greeting}, {first}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {state.features.market && <><Link href="/wallet" className="hidden items-center gap-2 rounded-full glass py-2 pl-2 pr-4 text-sm font-bold shadow-card sm:flex" aria-label={`Wallet balance ${naira(state.wallet.balanceKobo / 100)}`}>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-lime-400 text-palm-900"><WalletIcon size={14} /></span>{naira(state.wallet.balanceKobo / 100)}
          </Link>
          <Link href="/orders" className="relative grid h-11 w-11 place-items-center rounded-full glass text-ink shadow-card" aria-label={`My orders${openOrders.length ? `, ${openOrders.length} in progress` : ""}`}>
            <Truck size={18} />{!!openOrders.length && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-suya-600 ring-2 ring-surface" />}
          </Link></>}
          <Link href="/notifications" className="relative grid h-11 w-11 place-items-center rounded-full glass text-ink shadow-card" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
            <Bell size={18} />{!!unread && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-suya-600 ring-2 ring-surface" />}
          </Link>
        </div>
      </header>

      <FoodSearchBar className="mb-4" />

      <InstallGuide className="mb-4" />
      <CookAlertsOffer />

      {!state.cookAlerts.enabled && (
        <Link href="/profile#cook-alerts" className="glass mb-4 flex items-center gap-3 rounded-[22px] px-4 py-3 shadow-card transition hover:bg-surface/80">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-suya-600 text-white"><BellRing size={18} /></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-bold">Get a reminder when it&apos;s time to cook</span><span className="block text-xs text-ink-mute">Pick a time for breakfast, lunch and dinner.</span></span>
          <ArrowRight size={18} className="shrink-0 text-ink-mute" />
        </Link>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <section className="adire rounded-[28px] p-5 text-white sm:p-6" aria-label="This week">
          <div className="flex items-center gap-5">
            <Ring value={cooked()} total={meals.length || 21} label="cooked" />
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">This week</p>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-lime-300">{now ? `Day ${day + 1} of 7` : "Week"}</span>
              </div>
              <Bar label="Breakfast" value={cooked("BREAKFAST")} total={7} />
              <Bar label="Lunch" value={cooked("LUNCH")} total={7} />
              <Bar label="Dinner" value={cooked("DINNER")} total={7} />
            </div>
          </div>
          {today.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {today.map((s) => (
                <button key={s.id} onClick={() => act("toggleCompleted", { slotId: s.id }, { success: s.isCompleted ? "Marked as not cooked." : `${PERIOD_STYLE[s.mealPeriod]?.label ?? "Meal"} marked as cooked.` })} disabled={!!busy}
                  aria-pressed={s.isCompleted} className="flex items-center gap-2 rounded-2xl bg-white/8 px-3 py-2.5 text-left transition hover:bg-white/14 disabled:opacity-60">
                  <span className={cx("grid h-5 w-5 shrink-0 place-items-center rounded-md border", s.isCompleted ? "border-lime-400 bg-lime-400 text-palm-900" : "border-white/35")}>{s.isCompleted && <Check size={13} strokeWidth={3} />}</span>
                  <span className="min-w-0"><span className="block text-[11px] font-medium text-white/60">{PERIOD_STYLE[s.mealPeriod]?.label}</span><span className="block truncate text-xs font-semibold">{s.mealName}</span></span>
                </button>
              ))}
            </div>
          )}
        </section>

        <div className="grid grid-cols-2 gap-4">
          <Link href="/pantry" className="group flex flex-col justify-between rounded-[28px] bg-lime-400 p-5 text-palm-900 transition hover:bg-lime-300">
            <span className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-palm-700 text-lime-300"><ChefHat size={18} /></span><ArrowUpRight size={18} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            <span className="mt-6 block">
              <span className="block text-[17px] font-bold leading-tight">Cook from your kitchen</span>
              <span className="mt-1 block text-xs font-medium text-palm-900/80">{cookNow.length ? `${cookNow.length} dish${cookNow.length === 1 ? "" : "es"} ready with what you have` : "Tick what you have at home"}</span>
            </span>
          </Link>
          <Link href="/shopping" className="card group flex flex-col justify-between rounded-[28px] p-5 transition hover:-translate-y-0.5">
            <span className="flex items-center justify-between"><span className="text-sm font-semibold">Shopping</span><span className="grid h-8 w-8 place-items-center rounded-full bg-palm-100 text-palm-700"><Plus size={16} /></span></span>
            <span className="mt-4 block">
              <span className="block text-[28px] font-bold leading-none">{toBuy.length}<span className="ml-1.5 text-sm font-medium text-ink-mute">left to buy</span></span>
              <span className="mt-1 block text-xs text-ink-mute">About {naira(toBuy.reduce((s, i) => s + i.price, 0))}</span>
              <span className="mt-3 flex gap-1" aria-hidden>{Array.from({ length: segments }, (_, i) => <span key={i} className={cx("h-5 flex-1 rounded-md", i < filled ? "bg-palm-600" : "bg-palm-100")} />)}</span>
            </span>
          </Link>
        </div>
      </div>

      <section className="mt-8 min-w-0">
        <div className="mb-3 flex items-center justify-between">
          <div><h2 className="text-lg font-bold">Today&apos;s plan</h2><p className="text-xs text-ink-mute">{now ? DAY_NAMES[day] : ""}{state.plan ? ` · ${state.plan.title}` : ""}</p></div>
          <div className="flex items-center gap-1">
            <button onClick={() => act("regenerateDay", { day }, { success: "Today's menu refreshed." })} disabled={!!busy || !state.plan} className="btn-ghost btn-sm">{busy === "regenerateDay" ? <Spinner size={13} /> : <RefreshCw size={14} />} Refresh</button>
            <Link href="/plan" className="btn-ghost btn-sm text-palm-700">Calendar <ArrowRight size={14} /></Link>
          </div>
        </div>
        {today.length ? (
          <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
            {today.map((s) => <MealPhotoCard key={s.id} slot={s} upNext={upNext?.id === s.id} onOpen={(slot) => setOpen({ mealName: slot.mealName, slot })} />)}
          </div>
        ) : !state.plan && (
          <Empty title="No plan for today yet" body="Create a weekly timetable to see what's cooking." action={<button onClick={() => act("newWeek", {}, { success: "Your weekly timetable is ready." })} disabled={!!busy} className="btn-primary">{busy === "newWeek" && <Spinner />} Create weekly plan</button>} />
        )}
        {gaps.length > 0 && <div className={cx("grid gap-2.5 sm:grid-cols-2", today.length > 0 && "mt-4")}>{gaps.map((e) => <EmptyMealRow key={e.period} entry={e} filling={busy === "fillSlot"} onFill={() => act("fillSlot", { day, period: e.period }, { success: "Meal found." })} />)}</div>}
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Ready to cook now</h2><Link href="/pantry" className="btn-ghost btn-sm text-palm-700">My kitchen <ArrowRight size={14} /></Link></div>
          {cookNow.length ? (
            <ul className="space-y-2.5">
              {cookNow.slice(0, 4).map(({ meal, match }) => (
                <li key={meal.id}>
                  <button onClick={() => setOpen({ mealName: meal.name })} className="card flex w-full items-center gap-3 p-2.5 pr-4 text-left transition hover:bg-palm-50">
                    <MealThumb name={meal.name} className="h-14 w-14 shrink-0 rounded-2xl" />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{meal.name}</span><span className="block truncate text-xs text-ink-mute">{match.missingIngredients.length ? `Missing ${match.missingIngredients.slice(0, 2).join(", ")}` : "Everything is in your kitchen"}</span></span>
                    <span className="shrink-0 rounded-full bg-lime-100 px-2.5 py-1 text-xs font-bold text-palm-800">{match.matchPercentage}%</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card p-5 text-sm text-ink-mute">Add the foodstuff you have at home and the dishes you can cook right now will appear here.</p>
          )}
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Tomorrow</h2><Link href="/plan" className="btn-ghost btn-sm text-palm-700">Full week <ArrowRight size={14} /></Link></div>
          {tomorrow.length ? (
            <ul className="space-y-2.5">
              {tomorrow.map((s) => (
                <li key={s.id}>
                  <button onClick={() => setOpen({ mealName: s.mealName, slot: s })} className="card flex w-full items-center gap-3 p-2.5 pr-4 text-left transition hover:bg-palm-50">
                    <MealThumb name={s.mealName} className="h-14 w-14 shrink-0 rounded-2xl" />
                    <span className="min-w-0 flex-1"><span className="eyebrow block">{PERIOD_STYLE[s.mealPeriod]?.label}</span><span className="block truncate text-sm font-semibold">{s.mealName}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="card p-5 text-sm text-ink-mute">Nothing planned yet.</p>}
        </section>
      </div>

      <MealDetail meal={open} onClose={() => setOpen(null)} />
    </>
  );
}
