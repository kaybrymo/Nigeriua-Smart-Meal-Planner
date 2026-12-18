// Day, night or automatic (follows the phone). The choice is kept on this phone only, so it works offline and
// stays after the app is closed. It is not removed on sign-out, because it belongs to the phone, not the account.

export type ThemeChoice = "day" | "night" | "auto";
export const THEME_KEY = "smp_theme";
export const THEME_EVENT = "smp-theme";

/**
 * Runs in <head> before anything is drawn, so a page never flashes white before turning dark.
 * Keep it small and self-contained: it is inlined into every page as text.
 */
export const THEME_SCRIPT = `(function(){try{var c=localStorage.getItem("${THEME_KEY}");var d=c==="night"||(c!=="day"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})()`;

export function getTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "day" || v === "night" ? v : "auto";
  } catch {
    return "auto";
  }
}

const systemDark = () => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

export function applyTheme(choice: ThemeChoice = getTheme()): void {
  const dark = choice === "night" || (choice === "auto" && systemDark());
  const el = document.documentElement;
  el.classList.toggle("dark", dark);
  el.style.colorScheme = dark ? "dark" : "light";
}

export function setTheme(choice: ThemeChoice): void {
  try {
    if (choice === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch { /* private mode: still applies until the page closes */ }
  applyTheme(choice);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: choice }));
}
