"use client";
import { Check, Lock } from "lucide-react";
import type { MealSlot } from "@/lib/types";
import { cx, PERIOD_STYLE } from "./ui";

export function MealCard({ slot, onOpen, compact = false }: { slot: MealSlot; onOpen: (s: MealSlot) => void; compact?: boolean }) {
  const p = PERIOD_STYLE[slot.mealPeriod] ?? PERIOD_STYLE.LUNCH;
  const sides = [slot.proteinName, slot.soupName, slot.swallowName].filter(Boolean).join(" · ");
  return (
    <button onClick={() => onOpen(slot)}
      className={cx("group w-full rounded-2xl border bg-white text-left transition hover:-translate-y-0.5 hover:border-palm-400 hover:shadow-card",
        compact ? "p-3" : "p-4", slot.isCompleted ? "border-palm-200 bg-palm-50/60" : "border-line")}>
      <span className="flex items-center justify-between gap-2">
        <span className={cx("badge", p.cls)}>{p.label}</span>
        <span className="flex items-center gap-1.5 text-ink-mute">
          {slot.isLocked && <Lock size={13} aria-label="Locked" />}
          {slot.isCompleted && <span className="grid h-5 w-5 place-items-center rounded-full bg-palm-600 text-white" aria-label="Cooked"><Check size={12} /></span>}
        </span>
      </span>
      <span className={cx("mt-2 block font-semibold leading-snug text-ink", compact ? "text-[13px]" : "text-[15px]", slot.isCompleted && "line-through decoration-palm-400/60")}>{slot.mealName}</span>
      {sides && <span className={cx("mt-1 block text-ink-mute", compact ? "text-[11px]" : "text-xs")}>{sides}</span>}
    </button>
  );
}

export const PERIOD_ORDER = ["BREAKFAST", "LUNCH", "DINNER", "DRINK"];
export const todayIndex = () => (new Date().getDay() + 6) % 7;
