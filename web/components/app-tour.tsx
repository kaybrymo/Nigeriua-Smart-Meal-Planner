"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { finishTour, TOUR_START, tourDue } from "@/lib/install";

/** `at` is the data-tour name of the button to point to. A phone and a wide screen each have their own copy of it. */
const STEPS: { at?: string; title: string; text: string }[] = [
  { title: "Welcome to your kitchen", text: "Here is a quick look at where everything is. It takes less than a minute." },
  { at: "/home", title: "Today", text: "See what to cook today, and mark each meal when it is cooked." },
  { at: "search", title: "How do I cook it?", text: "Search any food to get its ingredients and cooking steps." },
  { at: "/explore", title: "Food explorer", text: "Look through dishes and find what goes well together." },
  { at: "/pantry", title: "My kitchen", text: "Keep a list of the food you have at home, so your plan can use it." },
  { at: "/plan", title: "Weekly plan", text: "Your meals for the whole week. Change any meal you do not like." },
  { at: "/shopping", title: "Shopping list", text: "What to buy for the week. Tick things off as you shop." },
  { at: "more", title: "Your profile and more", text: "Choose foods you never eat, set cook alerts, or take this tour again." },
];
const GAP = 14, EDGE = 16, WIDTH = 360;

const find = (name?: string): DOMRect | null => {
  if (!name) return null;
  for (const el of document.querySelectorAll(`[data-tour="${name}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width && r.height) return r;
  }
  return null;
};

/** Puts the card beside the button on a wide screen, and above or below it on a phone. */
function place(r: DOMRect | null): CSSProperties {
  const w = window.innerWidth, h = window.innerHeight, width = Math.min(WIDTH, w - EDGE * 2);
  if (!r) return { width, left: (w - width) / 2, top: "50%", transform: "translateY(-50%)", maxHeight: h - EDGE * 2 };
  if (w - r.right >= width + GAP + EDGE) return r.top < h / 2
    ? { width, left: r.right + GAP, top: Math.max(EDGE, r.top), maxHeight: h - Math.max(EDGE, r.top) - EDGE }
    : { width, left: r.right + GAP, bottom: Math.max(EDGE, h - r.bottom), maxHeight: r.bottom - EDGE };
  const left = Math.min(Math.max(EDGE, r.left + r.width / 2 - width / 2), w - width - EDGE);
  return r.top > h / 2 ? { width, left, bottom: h - r.top + GAP, maxHeight: r.top - GAP - EDGE } : { width, left, top: r.bottom + GAP, maxHeight: h - r.bottom - GAP - EDGE };
}

/** A short tour of the main buttons. It opens by itself the first time the installed app reaches Today. */
export function AppTour() {
  const pathname = usePathname();
  const [step, setStep] = useState<number | null>(null);
  const [spot, setSpot] = useState<{ rect: DOMRect | null; card: CSSProperties } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const open = step !== null;

  useEffect(() => { if (pathname === "/home" && tourDue()) setStep(0); }, [pathname]);
  useEffect(() => {
    const start = () => setStep(0);
    window.addEventListener(TOUR_START, start);
    return () => window.removeEventListener(TOUR_START, start);
  }, []);

  const end = useCallback(() => { setStep(null); setSpot(null); finishTour(); }, []);
  const last = step === STEPS.length - 1;

  // The search and menu buttons sit at the top of the page, so the page is brought back there and held still.
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; before?.focus?.(); };
  }, [open]);

  useLayoutEffect(() => {
    if (step === null) return;
    const name = STEPS[step].at;
    // On a short, wide screen the button can be further down the side menu.
    document.querySelectorAll(`aside [data-tour="${name}"]`).forEach((el) => el.scrollIntoView({ block: "nearest", behavior: "instant" }));
    const measure = () => { const rect = find(name); setSpot({ rect, card: place(rect) }); };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [step]);
  const ready = !!spot;
  useEffect(() => { if (ready) card.current?.focus(); }, [step, ready]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end();
      // Keeps the Tab key inside the tour, because everything behind it is covered.
      if (e.key !== "Tab" || !card.current) return;
      const buttons = [...card.current.querySelectorAll("button")], first = buttons[0], final = buttons[buttons.length - 1];
      const at = document.activeElement;
      if (!card.current.contains(at)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && (at === first || at === card.current)) { e.preventDefault(); final.focus(); }
      else if (!e.shiftKey && at === final) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, end]);

  if (step === null || !spot) return null;
  const { rect } = spot, { title, text } = STEPS[step];
  return createPortal(
    <div className="no-print fixed inset-0 z-50">
      {rect
        ? <div aria-hidden className="absolute rounded-full shadow-[0_0_0_200vmax_rgb(14_34_24/0.62)] ring-4 ring-lime-400 transition-all duration-300 motion-reduce:transition-none"
            style={{ left: rect.left - 5, top: rect.top - 5, width: rect.width + 10, height: rect.height + 10 }} />
        : <div aria-hidden className="anim-fade absolute inset-0 bg-palm-900/60" />}
      <div ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text"
        className="absolute overflow-y-auto rounded-[26px] bg-surface p-5 shadow-pop outline-none" style={spot.card}>
        <p className="eyebrow">{step + 1} of {STEPS.length}</p>
        <h2 id="tour-title" className="mt-1 text-[20px] font-bold text-ink">{title}</h2>
        <p id="tour-text" className="mt-1.5 text-[15px] text-ink-soft">{text}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          {last ? <span /> : <button type="button" onClick={end} className="btn-ghost -ml-3">Skip tour</button>}
          <div className="flex gap-2">
            {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="btn-outline">Back</button>}
            <button type="button" onClick={() => (last ? end() : setStep(step + 1))} className="btn-primary">{last ? "Start cooking" : step ? "Next" : "Show me"}</button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
