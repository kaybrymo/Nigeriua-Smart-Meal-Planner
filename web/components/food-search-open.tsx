"use client";
import { Search } from "lucide-react";
import dynamic from "next/dynamic";
import { cx } from "./ui";

// Kept apart from the search window itself, which carries the recipe book: pages can show search
// buttons without downloading it, and the window loads just after the page appears.
export const FOOD_SEARCH_EVENT = "nsmp:food-search";
/** A tap made before the window had loaded, kept so the window opens as soon as it is ready instead of ignoring it. */
let early: string | null = null;
export const takeEarlySearch = () => { const q = early; early = null; return q; };
export const openFoodSearch = (query = "") => {
  // The window cancels the event to say it has it.
  if (window.dispatchEvent(new CustomEvent(FOOD_SEARCH_EVENT, { detail: query, cancelable: true }))) early = query;
};

export const FoodSearchWindow = dynamic(() => import("./food-search").then((m) => m.FoodSearch), { ssr: false });

/** The search box on the Today page: a button that looks like a box, opening the full search. */
export function FoodSearchBar({ className }: { className?: string }) {
  return (
    <button onClick={() => openFoodSearch()} className={cx("glass flex w-full items-center gap-3 rounded-full px-4 py-3 text-left shadow-card transition hover:bg-surface/80", className)}>
      <Search size={18} className="shrink-0 text-palm-600" />
      <span className="min-w-0 flex-1 truncate text-sm text-ink-mute">How do I cook… search any food</span>
      <kbd className="hidden rounded-md border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-ink-mute lg:inline">/</kbd>
    </button>
  );
}
