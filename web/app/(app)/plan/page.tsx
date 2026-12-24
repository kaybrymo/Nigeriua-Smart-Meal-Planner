"use client";
import { CalendarPlus, Check, Lock, MoreHorizontal, Printer, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { dayEntries, EmptyMealRow, MealRow, PERIOD_ORDER, todayIndex } from "@/components/meal-card";
import { MealDetail, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { cx, Empty, Modal, Spinner } from "@/components/ui";
import { DAY_NAMES } from "@/lib/types";

export default function PlanPage() {
  const { state, held, act, busy } = useApp();
  const [open, setOpen] = useState<MealRef | null>(null);
  const [confirm, setConfirm] = useState<null | "regenerateWeek" | "newWeek">(null);
  const [menu, setMenu] = useState(false);
  const [day, setDay] = useState(0);
  const [today, setToday] = useState(-1);
  const [swapping, setSwapping] = useState<string | null>(null);
  useEffect(() => { const t = todayIndex(); setToday(t); setDay(t); }, []);

  const byDay = (d: number) => state.slots.filter((s) => s.dayOfWeek === d).sort((a, b) => PERIOD_ORDER.indexOf(a.mealPeriod) - PERIOD_ORDER.indexOf(b.mealPeriod));
  const locked = state.slots.filter((s) => s.isLocked).length;
  const slots = byDay(day);
  const dayMeals = slots.filter((s) => s.mealPeriod !== "DRINK");
  const dayCooked = dayMeals.filter((s) => s.isCompleted).length;
  const entries = dayEntries(state.slots, held, day);
  const fill = async (period: string) => { setSwapping(period); await act("fillSlot", { day, period }, { success: "Meal found." }); setSwapping(null); };
  const next = dayMeals.find((s) => !s.isCompleted);

  // Calendar dates for the strip come from the plan's Monday start date.
  const start = state.plan ? new Date(state.plan.startDate + "T00:00:00Z") : null;
  const dateOf = (i: number) => (start ? new Date(start.getTime() + i * 86_400_000) : null);
  const range = start ? `${dateOf(0)!.toLocaleDateString("en-NG", { day: "numeric", month: "short", timeZone: "UTC" })} – ${dateOf(6)!.toLocaleDateString("en-NG", { day: "numeric", month: "short", timeZone: "UTC" })}` : "";
  const dot = (i: number) => {
    const m = byDay(i).filter((s) => s.mealPeriod !== "DRINK");
    if (!m.length) return "bg-line";
    const c = m.filter((s) => s.isCompleted).length;
    return c === m.length ? "bg-palm-600" : c > 0 ? "bg-lime-500" : "bg-ink-mute/40";
  };

  const run = async (type: "regenerateWeek" | "newWeek") => {
    setConfirm(null);
    await act(type, {}, { success: type === "newWeek" ? "A fresh week has started." : "Your timetable has been regenerated." });
  };
  const swap = async (id: string) => { setSwapping(id); await act("changeMeal", { slotId: id }, { success: "Swapped for a new suggestion." }); setSwapping(null); };

  return (
    <>
      <header className="no-print mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-[22px] font-bold leading-tight sm:text-[28px]">{state.plan?.title ?? "Weekly timetable"}</h1>
          {range && <p className="text-xs font-medium text-ink-mute">{range}</p>}
        </div>
        <div className="relative flex shrink-0 items-center gap-2">
          <button onClick={() => setConfirm("regenerateWeek")} disabled={!!busy || !state.plan} className="btn-primary hidden sm:inline-flex">{busy === "regenerateWeek" ? <Spinner /> : <RefreshCw size={16} />} Regenerate</button>
          <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="menu" aria-label="More actions" className="grid h-11 w-11 place-items-center rounded-full glass shadow-card"><MoreHorizontal size={18} /></button>
          {menu && (
            <>
              <button className="fixed inset-0 z-10 cursor-default" aria-hidden tabIndex={-1} onClick={() => setMenu(false)} />
              <div role="menu" className="anim-pop absolute right-0 top-12 z-20 w-56 overflow-hidden rounded-2xl glass-strong p-1.5 shadow-pop">
                {[
                  { icon: RefreshCw, label: "Regenerate this week", on: () => setConfirm("regenerateWeek") },
                  { icon: CalendarPlus, label: "Start a new week", on: () => setConfirm("newWeek") },
                  { icon: Printer, label: "Print timetable", on: () => window.print() },
                ].map(({ icon: Icon, label, on }) => (
                  <button key={label} role="menuitem" onClick={() => { setMenu(false); on(); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-sand"><Icon size={15} className="text-ink-mute" /> {label}</button>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      {!state.plan ? (
        <Empty icon={<Sparkles size={22} />} title="No timetable yet" body="Create a weekly plan built around your household's cuisine and kitchen." action={<button onClick={() => run("newWeek")} disabled={!!busy} className="btn-primary">{busy === "newWeek" && <Spinner />} Create weekly plan</button>} />
      ) : (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)] print:block">
          <section className="min-w-0 print:hidden">
            <div className="grid grid-cols-7 gap-1.5" role="tablist" aria-label="Day of the week">
              {DAY_NAMES.map((n, i) => {
                const d = dateOf(i);
                const on = day === i;
                return (
                  <button key={n} role="tab" aria-selected={on} aria-label={`${n}${i === today ? ", today" : ""}`} onClick={() => setDay(i)}
                    className={cx("flex flex-col items-center gap-1 rounded-2xl py-2.5 transition", on ? "bg-palm-600 text-white shadow-[0_8px_20px_-10px_rgb(31_74_51/0.7)]" : "glass text-ink hover:bg-surface/80", i === today && !on && "ring-1 ring-palm-400")}>
                    <span className={cx("text-[11px] font-medium", on ? "text-white/70" : "text-ink-mute")}>{n.slice(0, 3)}</span>
                    <span className="text-lg font-bold leading-none">{d ? d.getUTCDate() : i + 1}</span>
                    <span className={cx("h-1.5 w-1.5 rounded-full", on ? "bg-lime-400" : dot(i))} />
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-ink-mute">
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-palm-600" /> All cooked</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-lime-500" /> In progress</span>
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-ink-mute/40" /> Planned</span>
            </div>

            <div className="card mt-4 p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <p className="font-bold">{DAY_NAMES[day]} · {dayCooked} of {dayMeals.length} cooked</p>
                <p className="truncate text-xs font-semibold text-ink-mute">{next ? `${next.mealPeriod[0]}${next.mealPeriod.slice(1).toLowerCase()} pending` : dayMeals.length ? "All done" : "Nothing planned"}</p>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={dayCooked} aria-valuemin={0} aria-valuemax={dayMeals.length} aria-label={`${DAY_NAMES[day]} progress`}>
                <div className="h-full rounded-full bg-palm-600 transition-all duration-500" style={{ width: `${dayMeals.length ? (dayCooked / dayMeals.length) * 100 : 0}%` }} />
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {entries.map((e) => e.slot
                ? <MealRow key={e.slot.id} slot={e.slot} swapping={swapping === e.slot.id} onSwap={(slot) => swap(slot.id)} onOpen={(slot) => setOpen({ mealName: slot.mealName, slot })} />
                : <EmptyMealRow key={e.period} entry={e} filling={swapping === e.period} onFill={() => fill(e.period)} />)}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs text-ink-mute">{locked ? `${locked} meal${locked === 1 ? " is" : "s are"} locked this week.` : "Open a meal to lock it in or mark it cooked."}</p>
              <button onClick={() => act("regenerateDay", { day }, { success: `${DAY_NAMES[day]} refreshed.` })} disabled={!!busy} className="btn-outline btn-sm shrink-0">{busy === "regenerateDay" ? <Spinner size={13} /> : <RefreshCw size={13} />} Refresh day</button>
            </div>
            <button onClick={() => setConfirm("regenerateWeek")} disabled={!!busy} className="btn-primary mt-4 w-full sm:hidden">{busy === "regenerateWeek" ? <Spinner /> : <RefreshCw size={16} />} Regenerate week</button>
          </section>

          <section className="hidden min-w-0 xl:block print:block" aria-label="Week at a glance">
            <h2 className="mb-3 text-lg font-bold">Week at a glance</h2>
            <div className="card overflow-hidden p-2">
              <table className="w-full table-fixed border-separate border-spacing-1 text-left text-[13px]">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-ink-mute">
                    <th scope="col" className="w-[52px] px-2 py-1.5 font-bold"><span className="sr-only">Day</span></th>
                    {["Breakfast", "Lunch", "Dinner", "Drink"].map((h) => <th key={h} scope="col" className="px-2 py-1.5 font-bold">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {DAY_NAMES.map((n, i) => {
                    const row = byDay(i);
                    return (
                      <tr key={n}>
                        <th scope="row" className="align-top">
                          <button onClick={() => setDay(i)} aria-label={`Show ${n}`} className={cx("w-full rounded-xl px-2 py-2 text-left font-bold", i === day ? "bg-palm-600 text-white" : "hover:bg-sand")}>{n.slice(0, 3)}{i === today && <span className={cx("block text-[9px] font-bold uppercase tracking-wide", i === day ? "text-lime-400" : "text-suya-600")}>Today</span>}</button>
                        </th>
                        {PERIOD_ORDER.map((period) => {
                          const slot = row.find((x) => x.mealPeriod === period);
                          return (
                            <td key={period} className="align-top">
                              {!slot && <button onClick={() => setDay(i)} className="flex min-h-[44px] w-full items-start rounded-xl border border-dashed border-ink-mute/40 px-2 py-2 text-left text-ink-mute">Empty</button>}
                              {slot && (
                                <button onClick={() => setOpen({ mealName: slot.mealName, slot })} title={slot.mealName}
                                  className={cx("flex h-full min-h-[44px] w-full items-start gap-1.5 rounded-xl px-2 py-2 text-left font-medium leading-snug transition hover:bg-palm-100", slot.isCompleted ? "bg-palm-50 text-ink-mute" : i === day ? "bg-palm-50" : "bg-ivory")}>
                                  <span className="line-clamp-2 flex-1">{slot.mealName}</span>
                                  {slot.isCompleted ? <Check size={13} className="mt-0.5 shrink-0 text-palm-600" aria-label="Cooked" /> : slot.isLocked ? <Lock size={11} className="mt-0.5 shrink-0 text-ink-mute" aria-label="Locked" /> : null}
                                </button>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm === "newWeek" ? "Start a new week?" : "Regenerate this week?"}
        footer={<><button onClick={() => setConfirm(null)} className="btn-ghost">Cancel</button><button onClick={() => confirm && run(confirm)} className="btn-primary">{confirm === "newWeek" ? "Start new week" : "Regenerate"}</button></>}>
        <p className="text-sm leading-relaxed text-ink-soft">
          {confirm === "newWeek"
            ? "This creates a fresh timetable and a new shopping list. Your current week is archived, and meals you marked as cooked stay in your history."
            : `Every unlocked meal will be replaced with a new suggestion and the shopping list will be rebuilt.${locked ? ` Your ${locked} locked meal${locked === 1 ? "" : "s"} will be kept.` : ""} Items you already ticked as bought stay ticked.`}
        </p>
      </Modal>
      <MealDetail meal={open} onClose={() => setOpen(null)} />
    </>
  );
}
