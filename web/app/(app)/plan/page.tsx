"use client";
import { CalendarPlus, Printer, Refrigerator, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { MealCard, PERIOD_ORDER, todayIndex } from "@/components/meal-card";
import { MealDetail, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { cx, Empty, Modal, PageHeader, Spinner } from "@/components/ui";
import { DAY_NAMES } from "@/lib/types";

export default function PlanPage() {
  const { state, act, busy } = useApp();
  const [open, setOpen] = useState<MealRef | null>(null);
  const [confirm, setConfirm] = useState<null | "regenerateWeek" | "newWeek">(null);
  const [day, setDay] = useState(0);
  const [today, setToday] = useState(-1);
  useEffect(() => { const t = todayIndex(); setToday(t); setDay(t); }, []);

  const byDay = (d: number) => state.slots.filter((s) => s.dayOfWeek === d).sort((a, b) => PERIOD_ORDER.indexOf(a.mealPeriod) - PERIOD_ORDER.indexOf(b.mealPeriod));
  const locked = state.slots.filter((s) => s.isLocked).length;
  const run = async (type: "regenerateWeek" | "newWeek") => {
    setConfirm(null);
    await act(type, {}, { success: type === "newWeek" ? "A fresh week has started." : "Your timetable has been regenerated." });
  };

  return (
    <>
      <PageHeader eyebrow={state.plan ? `Week of ${new Date(state.plan.startDate + "T00:00:00Z").toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}` : "Weekly plan"}
        title={state.plan?.title ?? "Weekly timetable"}
        description="Tap a meal for its recipe, to swap it or to lock it in. Locked meals stay put when you regenerate."
        actions={<>
          <button onClick={() => window.print()} className="btn-outline"><Printer size={16} /> Print</button>
          <button onClick={() => setConfirm("newWeek")} disabled={!!busy} className="btn-outline"><CalendarPlus size={16} /> New week</button>
          <button onClick={() => setConfirm("regenerateWeek")} disabled={!!busy} className="btn-primary">{busy === "regenerateWeek" ? <Spinner /> : <RefreshCw size={16} />} Regenerate</button>
        </>} />

      {!state.slots.length ? (
        <Empty icon={<Sparkles size={22} />} title="No timetable yet" body="Create a weekly plan built around your household's cuisine and kitchen." action={<button onClick={() => run("newWeek")} disabled={!!busy} className="btn-primary">{busy === "newWeek" && <Spinner />} Create weekly plan</button>} />
      ) : (
        <>
          <div className="no-print mb-4 flex gap-1.5 overflow-x-auto pb-1 xl:hidden" role="tablist" aria-label="Day">
            {DAY_NAMES.map((n, i) => (
              <button key={n} role="tab" aria-selected={day === i} onClick={() => setDay(i)} className={cx("chip shrink-0", day === i && "chip-on")}>{n.slice(0, 3)}{i === today && <span className={cx("h-1.5 w-1.5 rounded-full", day === i ? "bg-gold-400" : "bg-suya-600")} />}</button>
            ))}
          </div>

          <div className="xl:hidden print:hidden">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-semibold">{DAY_NAMES[day]}{day === today && <span className="ml-2 align-middle text-xs font-bold uppercase tracking-wide text-suya-600">Today</span>}</h2>
              <button onClick={() => act("regenerateDay", { day }, { success: `${DAY_NAMES[day]} refreshed.` })} disabled={!!busy} className="btn-ghost btn-sm">{busy === "regenerateDay" ? <Spinner size={13} /> : <RefreshCw size={14} />} Refresh day</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">{byDay(day).map((s) => <MealCard key={s.id} slot={s} onOpen={(slot) => setOpen({ mealName: slot.mealName, slot })} />)}</div>
          </div>

          <div className="hidden gap-3 xl:grid xl:grid-cols-7 print:grid print:grid-cols-7">
            {DAY_NAMES.map((n, i) => (
              <section key={n} className={cx("rounded-2xl p-2", i === today ? "bg-palm-50 ring-1 ring-palm-200" : "bg-sand/60")}>
                <div className="mb-2 flex items-center justify-between px-1.5 pt-1">
                  <h2 className="text-[15px] font-semibold">{n.slice(0, 3)}{i === today && <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wide text-suya-600">Today</span>}</h2>
                  <button onClick={() => act("regenerateDay", { day: i }, { success: `${n} refreshed.` })} disabled={!!busy} className="no-print rounded-lg p-1.5 text-ink-mute hover:bg-white hover:text-palm-600" aria-label={`Refresh ${n}`} title={`Refresh ${n}`}><RefreshCw size={13} /></button>
                </div>
                <div className="space-y-2">{byDay(i).map((s) => <MealCard key={s.id} slot={s} compact onOpen={(slot) => setOpen({ mealName: slot.mealName, slot })} />)}</div>
              </section>
            ))}
          </div>

          <p className="no-print mt-5 flex items-center gap-2 text-xs text-ink-mute"><Refrigerator size={14} /> The timetable favours dishes you can cook from your kitchen. {locked ? `${locked} meal${locked === 1 ? " is" : "s are"} locked.` : "Lock a meal to keep it when you regenerate."}</p>
        </>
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
