"use client";
import { ArrowRight, Bell, CalendarDays, ChefHat, Refrigerator, RefreshCw, ShoppingBasket, Sparkles, Truck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MealCard, PERIOD_ORDER, todayIndex } from "@/components/meal-card";
import { MealDetail, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { Empty, PageHeader, Spinner, Stat } from "@/components/ui";
import { analyzePantryMatch } from "@/lib/engine/recommendation";
import { naira } from "@/lib/engine/shopping";
import { DAY_NAMES } from "@/lib/types";

export default function HomePage() {
  const { state, catalog, act, busy } = useApp();
  const [open, setOpen] = useState<MealRef | null>(null);
  // Dates depend on the visitor's clock, so they are filled in after the page loads in the browser.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const day = now ? todayIndex() : 0;
  const today = state.slots.filter((s) => s.dayOfWeek === day).sort((a, b) => PERIOD_ORDER.indexOf(a.mealPeriod) - PERIOD_ORDER.indexOf(b.mealPeriod));
  const tomorrow = state.slots.filter((s) => s.dayOfWeek === (day + 1) % 7 && s.mealPeriod !== "DRINK").sort((a, b) => PERIOD_ORDER.indexOf(a.mealPeriod) - PERIOD_ORDER.indexOf(b.mealPeriod));
  const meals = state.slots.filter((s) => s.mealPeriod !== "DRINK");
  const cooked = meals.filter((s) => s.isCompleted).length;
  const toBuy = state.shopping.filter((i) => !i.isPurchased);
  const openOrders = state.orders.filter((o) => !["DELIVERED", "COMPLETED", "REJECTED", "CANCELLED"].includes(o.status));
  const unread = state.notifications.filter((n) => !n.isRead).length;

  const cookNow = useMemo(() => {
    if (!state.pantry.some((p) => p.isAvailable)) return [];
    return catalog.meals.filter((m) => m.isActive)
      .map((m) => ({ meal: m, match: analyzePantryMatch(m.name, m.category, m.ingredients, state.pantry) }))
      .filter((x) => x.match.canCookNow && x.match.matchPercentage >= 50)
      .sort((a, b) => b.match.matchPercentage - a.match.matchPercentage).slice(0, 4);
  }, [catalog.meals, state.pantry]);

  const hour = now?.getHours() ?? 12;
  const greeting = !now ? "Welcome" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const date = now ? now.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" }) : "Today";

  return (
    <>
      <PageHeader eyebrow={date} title={`${greeting}, ${state.user.name.split(" ")[0]}`}
        description={state.household ? `${state.household.name} · ${state.household.adultCount} adult${state.household.adultCount === 1 ? "" : "s"}${state.household.childrenCount ? `, ${state.household.childrenCount} child${state.household.childrenCount === 1 ? "" : "ren"}` : ""} · ${state.household.primaryCuisine} kitchen` : undefined}
        actions={<Link href="/plan" className="btn-outline"><CalendarDays size={16} /> Full week</Link>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Meals cooked this week" value={`${cooked}/${meals.length}`} icon={<ChefHat size={20} />} />
        <Stat label="Items left to buy" value={toBuy.length} tone="suya" icon={<ShoppingBasket size={20} />} />
        <Stat label="Estimated spend left" value={naira(toBuy.reduce((s, i) => s + i.price, 0))} tone="gold" icon={<Sparkles size={20} />} />
        <Stat label="Open orders" value={openOrders.length} tone="ink" icon={<Truck size={20} />} />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Today&apos;s menu{now ? ` · ${DAY_NAMES[day]}` : ""}</h2>
          <button onClick={() => act("regenerateDay", { day }, { success: "Today's menu refreshed." })} disabled={!!busy} className="btn-ghost btn-sm">{busy === "regenerateDay" ? <Spinner size={13} /> : <RefreshCw size={14} />} Refresh today</button>
        </div>
        {today.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{today.map((s) => <MealCard key={s.id} slot={s} onOpen={(slot) => setOpen({ mealName: slot.mealName, slot })} />)}</div>
        ) : (
          <Empty icon={<CalendarDays size={22} />} title="No plan for today yet" body="Generate a weekly timetable to see what's cooking." action={<button onClick={() => act("newWeek", {}, { success: "Your weekly timetable is ready." })} disabled={!!busy} className="btn-primary">{busy === "newWeek" && <Spinner />} Create weekly plan</button>} />
        )}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Cook from your kitchen</h2>
            <Link href="/pantry" className="flex items-center gap-1 text-xs font-semibold text-palm-600 hover:underline">My kitchen <ArrowRight size={13} /></Link>
          </div>
          {cookNow.length ? (
            <ul className="divide-y divide-line">
              {cookNow.map(({ meal, match }) => (
                <li key={meal.id}>
                  <button onClick={() => setOpen({ mealName: meal.name })} className="flex w-full items-center gap-3 py-3 text-left hover:bg-ivory">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-palm-50 text-xs font-bold text-palm-700">{match.matchPercentage}%</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{meal.name}</span><span className="block truncate text-xs text-ink-mute">{match.missingIngredients.length ? `Missing ${match.missingIngredients.slice(0, 2).join(", ")}` : "Everything is in your kitchen"}</span></span>
                    <ArrowRight size={15} className="text-ink-mute" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-start gap-3 py-2 text-sm text-ink-mute"><Refrigerator size={18} className="mt-0.5 shrink-0" /> Add the foodstuff you have at home and we will show dishes you can cook right now.</p>
          )}
        </section>

        <section className="space-y-6">
          <div className="card p-5">
            <h2 className="mb-3 text-lg font-semibold">Tomorrow</h2>
            {tomorrow.length ? <ul className="space-y-2.5">{tomorrow.map((s) => <li key={s.id} className="flex items-baseline justify-between gap-3 text-sm"><span className="eyebrow w-20 shrink-0">{s.mealPeriod.toLowerCase()}</span><span className="flex-1 text-right font-semibold">{s.mealName}</span></li>)}</ul> : <p className="text-sm text-ink-mute">Nothing planned yet.</p>}
          </div>
          <Link href="/notifications" className="card flex items-center gap-3 p-4 transition hover:border-palm-400">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-suya-50 text-suya-600"><Bell size={18} /></span>
            <span className="flex-1 text-sm"><span className="block font-semibold">{unread ? `${unread} unread notification${unread === 1 ? "" : "s"}` : "You're all caught up"}</span><span className="text-ink-mute">Order updates and reminders</span></span>
            <ArrowRight size={15} className="text-ink-mute" />
          </Link>
        </section>
      </div>

      <MealDetail meal={open} onClose={() => setOpen(null)} />
    </>
  );
}
