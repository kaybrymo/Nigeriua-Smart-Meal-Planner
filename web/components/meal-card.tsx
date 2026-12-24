"use client";
import { Check, CircleSlash, CupSoda, Lock, RefreshCw, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { inWords } from "@/lib/avoid";
import { foodPhoto, smallPhoto } from "@/lib/food-photos";
import type { MealSlot } from "@/lib/types";
import type { Held } from "./store";
import { cx, PERIOD_STYLE, Spinner } from "./ui";

export const PERIOD_ORDER = ["BREAKFAST", "LUNCH", "DINNER", "DRINK"];
export const todayIndex = () => (new Date().getDay() + 6) % 7;

/** A dish's photo. `small` is for list rows. A big photo shows its small copy at once and sharpens when the rest arrives. */
export function MealThumb({ name, drink = false, small = false, className }: { name: string; drink?: boolean; small?: boolean; className?: string }) {
  const src = foodPhoto(name)?.src ?? null;
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    const little = smallPhoto(src);
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={small ? little : src} alt="" loading={small ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} style={small ? undefined : { backgroundImage: `url("${little}")` }} className={cx("bg-sand bg-cover bg-center object-cover", className)} />;
  }
  const Icon = drink ? CupSoda : UtensilsCrossed;
  return <span aria-hidden className={cx("grid place-items-center bg-palm-100 text-palm-600", className)}><Icon size={20} /></span>;
}

function StatusPill({ slot, upNext }: { slot: MealSlot; upNext?: boolean }) {
  if (slot.isCompleted) return <span className="badge bg-palm-600 text-white"><Check size={11} /> Cooked</span>;
  if (upNext) return <span className="badge bg-lime-400 text-palm-900">Up next</span>;
  if (slot.isLocked) return <span className="badge bg-surface text-ink"><Lock size={10} /> Locked</span>;
  return null;
}

/** Photo-led card for the dashboard's "Today's plan" row. */
export function MealPhotoCard({ slot, upNext, onOpen }: { slot: MealSlot; upNext?: boolean; onOpen: (s: MealSlot) => void }) {
  const p = PERIOD_STYLE[slot.mealPeriod] ?? PERIOD_STYLE.LUNCH;
  const sides = [slot.proteinName, slot.soupName, slot.swallowName].filter(Boolean).join(" · ");
  return (
    <button onClick={() => onOpen(slot)} className="group flex w-[168px] shrink-0 snap-start flex-col self-start text-left sm:w-auto">
      <span className="relative block overflow-hidden rounded-3xl">
        <MealThumb name={slot.mealName} drink={slot.mealPeriod === "DRINK"} className="aspect-[4/3] w-full transition duration-300 group-hover:scale-[1.03]" />
        <span className="absolute left-2 top-2"><StatusPill slot={slot} upNext={upNext} /></span>
      </span>
      <span className="eyebrow mt-2.5 block">{p.label}</span>
      <span className={cx("mt-0.5 block text-[15px] font-semibold leading-snug text-ink", slot.isCompleted && "text-ink-mute")}>{slot.mealName}</span>
      {sides && <span className="mt-0.5 block truncate text-xs text-ink-mute">{sides}</span>}
    </button>
  );
}

/** Row for the weekly plan's day view: thumbnail, name, and a swap button. */
export function MealRow({ slot, onOpen, onSwap, swapping }: { slot: MealSlot; onOpen: (s: MealSlot) => void; onSwap: (s: MealSlot) => void; swapping: boolean }) {
  const p = PERIOD_STYLE[slot.mealPeriod] ?? PERIOD_STYLE.LUNCH;
  const sides = [slot.proteinName, slot.soupName, slot.swallowName].filter(Boolean).join(" · ");
  return (
    <div className={cx("card flex items-center gap-3 p-2.5 pr-3", slot.isCompleted && "bg-palm-50")}>
      <button onClick={() => onOpen(slot)} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left">
        <MealThumb small name={slot.mealName} drink={slot.mealPeriod === "DRINK"} className="h-16 w-16 shrink-0 rounded-2xl" />
        <span className="min-w-0">
          <span className="eyebrow flex items-center gap-1.5">{p.label}{slot.isLocked && <Lock size={10} aria-label="Locked" />}</span>
          <span className={cx("mt-0.5 block text-[15px] font-semibold leading-snug", slot.isCompleted && "text-ink-mute line-through decoration-palm-400/60")}>{slot.mealName}</span>
          {sides && <span className="block truncate text-xs text-ink-mute">{sides}</span>}
        </span>
      </button>
      {slot.isCompleted ? (
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-palm-600 text-white" aria-label="Cooked"><Check size={15} /></span>
      ) : (
        <button onClick={() => onSwap(slot)} disabled={swapping || slot.isLocked} title={slot.isLocked ? "Unlock this meal to swap it" : undefined}
          className="no-print inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-palm-100 disabled:opacity-50">
          {swapping ? <Spinner size={12} /> : <RefreshCw size={12} />} Swap
        </button>
      )}
    </div>
  );
}

/** One day's meals in order. A period with no slot is empty, or held back for a food the household never eats. */
export type DayEntry = { period: string; slot?: MealSlot; held?: Held };
export const dayEntries = (slots: MealSlot[], held: Held[], day: number): DayEntry[] => PERIOD_ORDER.flatMap((period): DayEntry[] => {
  const here = slots.filter((s) => s.dayOfWeek === day && s.mealPeriod === period);
  return here.length ? here.map((slot) => ({ period, slot })) : [{ period, held: held.find((h) => h.slot.dayOfWeek === day && h.slot.mealPeriod === period) }];
});

/** Says why a meal is empty, and lets the household try again or change its choices. */
export function EmptyMealRow({ entry, onFill, filling }: { entry: DayEntry; onFill: () => void; filling: boolean }) {
  const p = PERIOD_STYLE[entry.period] ?? PERIOD_STYLE.LUNCH;
  const drink = entry.period === "DRINK";
  return (
    <div className="flex items-center gap-3 rounded-[22px] border border-dashed border-ink-mute/40 p-2.5 pr-3">
      <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sand text-ink-mute"><CircleSlash size={20} /></span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow">{p.label}</span>
        <span className="mt-0.5 block text-[15px] font-semibold leading-snug">{entry.held ? "Held back" : `No ${drink ? "drink" : "meal"} fits your choices`}</span>
        <span className="mt-0.5 block text-xs text-ink-mute">{entry.held ? `The planned ${drink ? "drink" : "dish"} has ${inWords(entry.held.foods)}.` : "We left it empty."} <Link href="/profile#avoid" className="font-semibold text-palm-600 hover:underline">Change choices</Link></span>
      </span>
      <button onClick={onFill} disabled={filling} className="no-print inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-palm-100 disabled:opacity-50">
        {filling ? <Spinner size={12} /> : <RefreshCw size={12} />} {entry.held ? "Replace" : "Try again"}
      </button>
    </div>
  );
}

/** Compact card for the week-at-a-glance grid. */
export function MealCard({ slot, onOpen, compact = false }: { slot: MealSlot; onOpen: (s: MealSlot) => void; compact?: boolean }) {
  const p = PERIOD_STYLE[slot.mealPeriod] ?? PERIOD_STYLE.LUNCH;
  const sides = [slot.proteinName, slot.soupName, slot.swallowName].filter(Boolean).join(" · ");
  return (
    <button onClick={() => onOpen(slot)}
      className={cx("group w-full rounded-2xl bg-surface text-left transition hover:shadow-card", compact ? "p-3" : "p-4", slot.isCompleted && "bg-palm-50")}>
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
