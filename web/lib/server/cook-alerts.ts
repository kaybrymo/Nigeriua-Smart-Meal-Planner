import "server-only";
import webpush from "web-push";
import type { Db } from "../db";
import { ALERT_PERIODS, alertMessage, alertTag, DEFAULT_ALERT_TIMES, duePeriods, localNow, type AlertPeriod, type AlertTimes } from "../cook-alerts";
import { avoidFrom, slotConflicts } from "../avoid";
import type { MealSlot, Preference } from "../types";
import { loadCatalog } from "./state";

/**
 * Phone notifications use Web Push. The site needs a key pair, set as VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY
 * (make one with `npx web-push generate-vapid-keys`). Without them, alerts still show while the app is open,
 * but not when it is closed.
 */
export const pushPublicKey = () => process.env.VAPID_PUBLIC_KEY || null;
let configured = false;
function pushReady(): boolean {
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  if (!configured) { webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:alerts@smartmealplanner.app", pub, priv); configured = true; }
  return true;
}

export type CookAlertSettings = { enabled: boolean; times: AlertTimes; timeZone: string };

export async function cookAlertSettings(d: Db, userId: string): Promise<CookAlertSettings> {
  const r = await d.one<{ enabled: boolean; breakfastTime: string | null; lunchTime: string | null; dinnerTime: string | null; timeZone: string }>(
    "SELECT enabled, breakfast_time, lunch_time, dinner_time, time_zone FROM cook_alert_settings WHERE user_id = $1", [userId]);
  if (!r) return { enabled: false, times: { ...DEFAULT_ALERT_TIMES }, timeZone: "Africa/Lagos" };
  return { enabled: r.enabled, times: { BREAKFAST: r.breakfastTime, LUNCH: r.lunchTime, DINNER: r.dinnerTime }, timeZone: r.timeZone };
}

type Sub = { endpoint: string; p256dh: string; auth: string };

/** Sends one notification to every phone the user turned alerts on for. Forgets phones that have unsubscribed. */
export async function pushToUser(d: Db, userId: string, payload: { title: string; body: string; tag: string; url?: string }): Promise<number> {
  if (!pushReady()) return 0;
  const subs = await d.q<Sub>("SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = $1", [userId]);
  let delivered = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 60 * 60, urgency: "high" });
      delivered++;
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await d.run("DELETE FROM push_subscriptions WHERE endpoint = $1", [s.endpoint]);
      else console.error("cook alert push failed", status ?? e);
    }
  }
  return delivered;
}

/** Uses up a ticket from the alert timer. True only the first time, and only while the ticket is fresh. */
export const redeemTicket = async (d: Db, id: string): Promise<boolean> =>
  (await d.run("DELETE FROM cook_alert_tickets WHERE id = $1 AND created_at > now() - interval '2 minutes'", [id])) === 1;

/**
 * Sends every alert that is due now. Run every few minutes by a scheduler; each meal's alert goes out at most
 * once a day, so running it more often is harmless.
 */
export async function sendDueCookAlerts(d: Db, now = new Date()): Promise<{ checked: number; sent: number }> {
  const users = await d.q<{ userId: string; breakfastTime: string | null; lunchTime: string | null; dinnerTime: string | null; timeZone: string }>(
    `SELECT s.user_id, s.breakfast_time, s.lunch_time, s.dinner_time, s.time_zone FROM cook_alert_settings s
     WHERE s.enabled AND EXISTS (SELECT 1 FROM push_subscriptions p WHERE p.user_id = s.user_id)`);
  let sent = 0;
  for (const u of users) {
    let local;
    try { local = localNow(u.timeZone, now); } catch { local = localNow("Africa/Lagos", now); }
    const due = duePeriods({ BREAKFAST: u.breakfastTime, LUNCH: u.lunchTime, DINNER: u.dinnerTime }, local.minutes);
    for (const period of due) {
      // Claim the alert first, so two runs at once cannot both send it.
      const claimed = await d.run("INSERT INTO cook_alert_log (user_id, day, meal_period) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [u.userId, local.day, period]);
      if (!claimed) continue;
      const slot = await todaysSlot(d, u.userId, local.weekday, period);
      const msg = alertMessage(period, slot);
      if (!msg) continue;
      sent += (await pushToUser(d, u.userId, { ...msg, tag: alertTag(local.day, period), url: "/home" })) ? 1 : 0;
    }
  }
  return { checked: users.length, sent };
}

export async function todaysSlot(d: Db, userId: string, weekday: number, period: AlertPeriod): Promise<MealSlot | undefined> {
  const slot = await d.one<MealSlot>(
    `SELECT s.* FROM meal_slots s JOIN weekly_plans w ON w.id = s.plan_id
     WHERE w.user_id = $1 AND w.is_active AND s.day_of_week = $2 AND s.meal_period = $3 ORDER BY w.created_at DESC LIMIT 1`,
    [userId, weekday, period]);
  if (!slot) return undefined;
  // A dish with something the household never eats is not named in an alert.
  const preferences = await d.q<Preference>("SELECT id, category, item_name, level FROM user_preferences WHERE user_id = $1", [userId]);
  const avoid = avoidFrom(preferences);
  return !slot.isCompleted && avoid.active && slotConflicts(avoid, slot, await loadCatalog(d)).length ? undefined : slot;
}

export { ALERT_PERIODS };
