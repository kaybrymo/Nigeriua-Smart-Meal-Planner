"use client";
import { Minus, Plus } from "lucide-react";
import { parseAmount, stepAmount } from "@/lib/foodstuff";
import { cx } from "./ui";

/** – and + buttons around an amount such as "2 cups", so nobody has to type numbers. Never goes below 1. */
export function AmountStepper({ value, onChange, name, className }: { value: string; onChange: (next: string) => void; name: string; className?: string }) {
  const { n, plain } = parseAmount(value);
  const atMin = plain && n <= 1;
  const btn = "grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-palm-50 hover:text-palm-700 active:scale-90 disabled:opacity-35 disabled:hover:bg-transparent";
  return (
    <span className={cx("no-print inline-flex items-center rounded-full bg-sand/80 p-0.5", className)}>
      <button type="button" onClick={() => onChange(stepAmount(value, -1))} disabled={atMin} className={btn} aria-label={`Less ${name}`}><Minus size={14} strokeWidth={2.5} /></button>
      <span className="min-w-[3.25rem] max-w-[9rem] truncate px-1 text-center text-xs font-semibold text-ink" aria-live="polite" aria-label={`${name} amount`}>{value || "1"}</span>
      <button type="button" onClick={() => onChange(stepAmount(value, 1))} className={btn} aria-label={`More ${name}`}><Plus size={14} strokeWidth={2.5} /></button>
    </span>
  );
}
