"use client";
import { History, Trash2 } from "lucide-react";
import { useState } from "react";
import { MealDetail, type MealRef } from "@/components/meal-detail";
import { useApp } from "@/components/store";
import { MealThumb } from "@/components/meal-card";
import { Empty, Modal, PageHeader, PERIOD_STYLE } from "@/components/ui";

export default function HistoryPage() {
  const { state, act } = useApp();
  const [open, setOpen] = useState<MealRef | null>(null);
  const [confirm, setConfirm] = useState(false);
  const items = state.history;
  const dates = [...new Set(items.map((h) => h.date))];
  const counts = new Map<string, number>();
  items.filter((h) => h.mealPeriod !== "DRINK").forEach((h) => counts.set(h.mealName, (counts.get(h.mealName) ?? 0) + 1));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <PageHeader eyebrow="Discover" title="Meal history" description="Every meal you mark as cooked lands here. Recent meals are suggested less often so the timetable stays varied."
        actions={items.length ? <button onClick={() => setConfirm(true)} className="btn-ghost"><Trash2 size={16} /> Clear history</button> : undefined} />
      {!items.length ? (
        <Empty icon={<History size={22} />} title="No meals cooked yet" body="Open a meal on your plan and choose “Mark cooked” to start your history." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            {dates.map((d) => (
              <section key={d}>
                <h2 className="mb-2 px-1 text-sm font-bold">{items.find((h) => h.date === d)?.dayName}<span className="ml-2 text-xs font-medium text-ink-mute">{d}</span></h2>
                <ul className="space-y-2">
                  {items.filter((h) => h.date === d).map((h) => (
                    <li key={h.id}>
                      <button onClick={() => setOpen({ mealName: h.mealName })} className="card flex w-full items-center gap-3 p-2.5 pr-4 text-left transition hover:bg-palm-50">
                        <MealThumb small name={h.mealName} drink={h.mealPeriod === "DRINK"} className="h-14 w-14 shrink-0 rounded-2xl" />
                        <span className="min-w-0 flex-1"><span className="eyebrow block">{PERIOD_STYLE[h.mealPeriod]?.label}</span><span className="block truncate text-sm font-semibold">{h.mealName}</span><span className="block truncate text-xs text-ink-mute">{[h.proteinName, h.soupName, h.swallowName].filter(Boolean).join(" · ")}</span></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <aside className="space-y-4">
            <div className="adire rounded-[28px] p-5 text-white"><p className="text-xs font-medium text-white/65">Meals cooked</p><p className="text-[34px] font-bold leading-tight">{items.length}</p><p className="text-xs font-medium text-lime-300">across {dates.length} day{dates.length === 1 ? "" : "s"}</p></div>
            <div className="card p-5">
              <h2 className="text-lg font-bold">Cooked most</h2>
              <ol className="mt-3 space-y-2.5">{top.map(([name, n], i) => <li key={name} className="flex items-center gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime-100 text-xs font-bold text-palm-800">{i + 1}</span><span className="min-w-0 flex-1 truncate font-semibold">{name}</span><span className="text-ink-mute">{n}×</span></li>)}</ol>
            </div>
          </aside>
        </div>
      )}
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Clear meal history?"
        footer={<><button onClick={() => setConfirm(false)} className="btn-ghost">Cancel</button><button onClick={async () => { setConfirm(false); await act("clearHistory", {}, { success: "History cleared." }); }} className="btn-danger">Clear history</button></>}>
        <p className="text-sm leading-relaxed text-ink-soft">All {items.length} cooked-meal records will be deleted. This cannot be undone, and recently cooked dishes may be suggested again sooner.</p>
      </Modal>
      <MealDetail meal={open} onClose={() => setOpen(null)} />
    </>
  );
}
