"use client";
import { Check, Plus, X } from "lucide-react";
import { useState } from "react";
import { parseItemList, QUICK_ITEMS, type ParsedItem } from "@/lib/foodstuff";
import { AmountStepper } from "./amount-stepper";
import { cx } from "./ui";

export type QuickStatus = "have" | "none";

/** One tap adds a common foodstuff. Items already there show a tick and do nothing. */
export function QuickChips({ status, onTap, title, className }: { status: (name: string) => QuickStatus; onTap: (name: string) => void; title: string; className?: string }) {
  return (
    <div className={cx("no-print", className)}>
      <p className="mb-2 px-1 text-xs font-semibold text-ink-mute">{title}</p>
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {QUICK_ITEMS.map((n) => {
          const have = status(n) === "have";
          return (
            <button key={n} type="button" onClick={() => !have && onTap(n)} aria-disabled={have} aria-label={have ? `${n}: already added` : `Add ${n}`}
              className={cx("chip shrink-0", have && "cursor-default border-palm-200 bg-palm-50 text-palm-700 hover:bg-palm-50")}>
              {have ? <Check size={13} strokeWidth={3} /> : <Plus size={13} strokeWidth={2.5} />}{n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * A box to type or paste several items at once ("rice, beans, 2 onions, palm oil"), with each item shown
 * underneath so its amount can be set with – and + before adding.
 */
export function ListAdder({ items, onItems, note, placeholder }: {
  items: ParsedItem[]; onItems: (items: ParsedItem[]) => void;
  /** A short note for an item that is already there, such as "already on your list". */
  note?: (name: string) => string | null;
  placeholder: string;
}) {
  const [textValue, setText] = useState("");
  const read = (t: string) => {
    setText(t);
    // Keep amounts already set with the buttons when the text changes.
    const prev = new Map(items.map((i) => [i.name.toLowerCase(), i.quantity]));
    onItems(parseItemList(t).map((i) => ({ ...i, quantity: prev.get(i.name.toLowerCase()) ?? i.quantity })));
  };
  return (
    <div className="space-y-3">
      <label className="block">
        <span className="label">Type or paste a list</span>
        <textarea className="input min-h-24 resize-y leading-relaxed" value={textValue} onChange={(e) => read(e.target.value)} placeholder={placeholder} rows={3} autoFocus />
        <span className="mt-1.5 block text-xs text-ink-mute">Separate items with commas or new lines. Put the amount first, like “2 onions”.</span>
      </label>
      {!!items.length && (
        <ul className="space-y-1.5" aria-label="Items to add">
          {items.map((it, i) => {
            const n = note?.(it.name);
            return (
              <li key={it.name} className="flex items-center gap-2 rounded-2xl bg-sand/50 py-1.5 pl-3 pr-1.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{it.name}</span>
                  {n && <span className="block truncate text-[11px] text-ink-mute">{n}</span>}
                </span>
                <AmountStepper name={it.name} value={it.quantity || "1"} onChange={(q) => onItems(items.map((x, j) => (j === i ? { ...x, quantity: q } : x)))} />
                <button type="button" onClick={() => onItems(items.filter((_, j) => j !== i))} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-mute hover:bg-danger-soft hover:text-danger" aria-label={`Don't add ${it.name}`}><X size={14} /></button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
