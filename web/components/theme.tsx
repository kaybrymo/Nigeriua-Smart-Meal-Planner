"use client";
import { Moon, SmartphoneNfc, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { applyTheme, getTheme, setTheme, THEME_EVENT, THEME_KEY, type ThemeChoice } from "@/lib/theme";
import { cx } from "./ui";

/** Keeps "Automatic" in step with the phone's own setting, and other open tabs in step with a change. */
export function ThemeSync() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => { if (getTheme() === "auto") applyTheme("auto"); };
    const onStorage = (e: StorageEvent) => { if (e.key === THEME_KEY || e.key === null) applyTheme(); };
    mq.addEventListener("change", onSystem);
    window.addEventListener("storage", onStorage);
    return () => { mq.removeEventListener("change", onSystem); window.removeEventListener("storage", onStorage); };
  }, []);
  return null;
}

const CHOICES: { value: ThemeChoice; label: string; hint: string; icon: typeof Sun }[] = [
  { value: "day", label: "Day", hint: "Light colours", icon: Sun },
  { value: "night", label: "Night", hint: "Dark colours", icon: Moon },
  { value: "auto", label: "Automatic", hint: "Follows your phone", icon: SmartphoneNfc },
];

export function ThemeCard() {
  const [choice, setChoice] = useState<ThemeChoice | null>(null);
  useEffect(() => {
    setChoice(getTheme());
    const on = (e: Event) => setChoice((e as CustomEvent<ThemeChoice>).detail);
    window.addEventListener(THEME_EVENT, on);
    return () => window.removeEventListener(THEME_EVENT, on);
  }, []);
  return (
    <section className="card p-5" aria-labelledby="theme-title">
      <h2 id="theme-title" className="text-lg font-semibold">Day and night mode</h2>
      <p className="mt-1 text-sm text-ink-mute">Saved on this phone, so it stays the same when you come back.</p>
      <div role="radiogroup" aria-labelledby="theme-title" className="mt-4 grid grid-cols-3 gap-1.5 rounded-[22px] bg-sand p-1.5">
        {CHOICES.map(({ value, label, hint, icon: Icon }) => {
          const on = choice === value;
          return (
            <button key={value} type="button" role="radio" aria-checked={on} onClick={() => { setTheme(value); setChoice(value); }}
              className={cx("flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-[18px] px-1 py-2 text-center transition active:scale-[0.97]",
                on ? "bg-surface text-ink shadow-card" : "text-ink-soft hover:bg-surface/50")}>
              <Icon size={18} className={on ? "text-palm-600" : "text-ink-mute"} />
              <span className="text-[13px] font-bold">{label}</span>
              <span className="text-[10.5px] leading-tight text-ink-mute">{hint}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
