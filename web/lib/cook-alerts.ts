// Cooking alerts: what is due, and what the notification says. Shared by the server (which pushes alerts to
// phones even when the app is closed) and the app (which shows them itself while it is open).
import { DAY_NAMES, type MealSlot } from "./types";

export const ALERT_PERIODS = ["BREAKFAST", "LUNCH", "DINNER"] as const;
export type AlertPeriod = (typeof ALERT_PERIODS)[number];
export type AlertTimes = Record<AlertPeriod, string | null>;
export const DEFAULT_ALERT_TIMES: AlertTimes = { BREAKFAST: "06:30", LUNCH: "12:00", DINNER: "17:30" };
export const PERIOD_WORD: Record<AlertPeriod, string> = { BREAKFAST: "breakfast", LUNCH: "lunch", DINNER: "dinner" };

/** An alert still goes out this long after its time, so a phone that was briefly offline or asleep still gets it. */
export const LATE_WINDOW_MINUTES = 45;

export const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** The date, weekday (0 = Monday, as in the plan) and minutes past midnight in a time zone. */
export function localNow(timeZone: string, at = new Date()): { day: string; weekday: number; minutes: number } {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(at).map((p) => [p.type, p.value]));
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: Math.max(0, DAY_NAMES.indexOf(parts.weekday)),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

/** The meals whose alert time has come in the last LATE_WINDOW_MINUTES. */
export function duePeriods(times: AlertTimes, minutes: number): AlertPeriod[] {
  return ALERT_PERIODS.filter((p) => {
    const t = times[p];
    if (!t) return false;
    const [h, m] = t.split(":").map(Number);
    const since = minutes - (h * 60 + m);
    return since >= 0 && since < LATE_WINDOW_MINUTES;
  });
}

const dish = (s: MealSlot) => {
  const sides = [s.swallowName && s.soupName ? `${s.swallowName} and ${s.soupName}` : s.soupName || s.swallowName, s.proteinName].filter(Boolean);
  return sides.length && !sides.some((x) => s.mealName.includes(x as string)) ? `${s.mealName} (${sides.join(", ")})` : s.mealName;
};

/** The notification for a meal, using today's dish from the plan when there is one. Null when it is already cooked. */
export function alertMessage(period: AlertPeriod, slot: MealSlot | undefined): { title: string; body: string } | null {
  const word = PERIOD_WORD[period];
  if (!slot) return { title: `Time to cook ${word}`, body: "Open the meal planner to see what to make." };
  if (slot.isCompleted) return null;
  return { title: `Time to cook ${word}`, body: `Today's ${word}: ${dish(slot)}` };
}

export const alertTag = (day: string, period: AlertPeriod) => `cook-${day}-${period}`;
