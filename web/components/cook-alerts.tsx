"use client";
import { BellRing, BellOff, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { ALERT_PERIODS, alertMessage, alertTag, DEFAULT_ALERT_TIMES, duePeriods, localNow, PERIOD_WORD, type AlertTimes } from "@/lib/cook-alerts";
import { alertsAsked, isInstalled, isIPhoneOrIPad, setAlertsAsked, TOUR_DONE, tourDue } from "@/lib/install";
import { useApp } from "./store";
import { cx, Field, Modal, Spinner } from "./ui";

const LABEL = { BREAKFAST: "Breakfast", LUNCH: "Lunch", DINNER: "Dinner" } as const;
const browserZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos"; } catch { return "Africa/Lagos"; } };
const supported = () => typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator;
/** Whether this phone lets the site show notifications. Asks the Permissions API first, which some browsers keep more up to date. */
async function permission(): Promise<NotificationPermission | "unsupported"> {
  if (!supported()) return "unsupported";
  try {
    const q = await navigator.permissions.query({ name: "notifications" });
    return q.state === "prompt" ? "default" : q.state;
  } catch {
    return Notification.permission;
  }
}
/** iPhones and iPads only allow notifications for apps on the Home Screen, so a browser tab there never asks. */
const mustInstallFirst = () => isIPhoneOrIPad() && !isInstalled();

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/** Only called from a tap. Asks the phone for permission and, when the site can push, signs this phone up for alerts while the app is closed. */
async function enableOnThisPhone(pushKey: string | null): Promise<{ ok: boolean; perm?: NotificationPermission; sub?: PushSubscriptionJSON; error?: string }> {
  if (mustInstallFirst()) return { ok: false, error: "Add the app to your Home Screen first, then turn alerts on from there." };
  if (!supported()) return { ok: false, error: "This browser can't show notifications." };
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return { ok: false, perm, error: "Notifications are blocked. Allow them for this site in your phone's browser settings, then try again." };
  if (!pushKey || !("PushManager" in window)) return { ok: true, perm };
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(pushKey) }));
    return { ok: true, perm, sub: sub.toJSON() };
  } catch {
    return { ok: true, perm }; // alerts still show while the app is open
  }
}

type App = Pick<ReturnType<typeof useApp>, "act" | "toast">;
const saveAlerts = (act: App["act"], enabled: boolean, times: AlertTimes, success: string) =>
  act("saveCookAlerts", { enabled, times, timeZone: browserZone() }, { success });

/** Everything one tap on "Turn on alerts" does. Returns what the phone now allows. */
async function turnAlertsOn({ act, toast }: App, pushKey: string | null, times: AlertTimes): Promise<NotificationPermission | "unsupported"> {
  const r = await enableOnThisPhone(pushKey);
  if (!r.ok) toast(r.error!, "error");
  else {
    if (r.sub?.endpoint) await act("savePushSubscription", { endpoint: r.sub.endpoint, keys: r.sub.keys }, { silent: true });
    await saveAlerts(act, true, times, "Cooking alerts are on.");
  }
  return r.perm ?? (supported() ? Notification.permission : "unsupported");
}

/**
 * Offers cook alerts by itself, once per phone, the first time Today is opened where alerts can work. The phone's own
 * permission question still waits for the tap: iPhones require that, and a "no" there is hard to undo.
 */
export function CookAlertsOffer() {
  const { state, act, toast, online } = useApp();
  const { pushKey, times } = state.cookAlerts;
  const [open, setOpen] = useState(false);
  const [working, setWorking] = useState(false);
  const [tourOver, setTourOver] = useState(false);
  useEffect(() => {
    if (!online || alertsAsked() || mustInstallFirst()) return;
    // One thing at a time: on a new phone the tour goes first.
    if (tourDue()) {
      const next = () => setTourOver(true);
      window.addEventListener(TOUR_DONE, next);
      return () => window.removeEventListener(TOUR_DONE, next);
    }
    let gone = false;
    void permission().then((p) => { if (!gone && p === "default") setOpen(true); });
    return () => { gone = true; };
  }, [online, tourOver]);
  const close = () => { setAlertsAsked(); setOpen(false); };
  const turnOn = async () => {
    setWorking(true);
    try { await turnAlertsOn({ act, toast }, pushKey, times); } finally { setWorking(false); close(); }
  };
  const chosen = ALERT_PERIODS.filter((p) => times[p]);
  return (
    <Modal open={open} onClose={close} title="Remind you when it's time to cook?" subtitle="An alert on this phone, with the meal from today's plan."
      footer={<><button onClick={close} disabled={working} className="btn-ghost">Not now</button><button onClick={turnOn} disabled={working} className="btn-primary">{working ? <Spinner /> : <BellRing size={16} />} Turn on alerts</button></>}>
      <ul className="grid grid-cols-3 gap-3 text-center">
        {chosen.map((p) => <li key={p} className="rounded-xl bg-ivory px-1 py-3"><p className="eyebrow">{LABEL[p]}</p><p className="mt-1 text-sm font-semibold">{times[p]}</p></li>)}
      </ul>
      <p className="mt-4 text-sm text-ink-soft">You can change the times or turn alerts off in your profile.</p>
    </Modal>
  );
}

/** Profile card: turn "time to cook" alerts on or off and choose a time for each meal. */
export function CookAlertsCard() {
  const { state, act, busy, toast, online } = useApp();
  const ca = state.cookAlerts;
  const [times, setTimes] = useState<AlertTimes>(ca.times);
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");
  const [working, setWorking] = useState(false);
  // Checked after the page loads: the server cannot know the phone, and the first draw must match the server's.
  const [needsHomeScreen, setNeedsHomeScreen] = useState(false);
  const [apple, setApple] = useState(false);
  useEffect(() => { void permission().then(setPerm); setNeedsHomeScreen(mustInstallFirst()); setApple(isIPhoneOrIPad()); }, []);
  useEffect(() => { setTimes(ca.times); }, [ca.times]);

  const save = (enabled: boolean, success: string) => saveAlerts(act, enabled, times, success);
  const turnOn = async () => {
    setWorking(true);
    try { setPerm(await turnAlertsOn({ act, toast }, ca.pushKey, times)); } finally { setWorking(false); }
  };
  const test = async () => {
    const r = await act<{ delivered: number; title: string; body: string }>("sendTestCookAlert", { timeZone: browserZone() });
    if (!r.ok || !r.data) return;
    // Without push (or if it did not reach this phone), show the same alert here so the household sees what it looks like.
    if (!r.data.delivered) {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.showNotification(r.data.title, { body: r.data.body, tag: "cook-test", icon: "/icon.svg" });
        else new Notification(r.data.title, { body: r.data.body });
      } catch {
        toast("This phone isn't letting the app show notifications. Allow them in your browser's site settings.", "error");
        return;
      }
    }
    toast("Test alert sent.");
  };
  const changed = ALERT_PERIODS.some((p) => times[p] !== ca.times[p]);

  return (
    <section id="cook-alerts" className="card scroll-mt-6 space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><BellRing size={18} className="text-suya-600" /> Cooking alerts</h2>
          <p className="mt-1 text-sm text-ink-soft">A reminder on this phone when it&apos;s time to cook, with that meal from today&apos;s plan.</p>
        </div>
        <span className={cx("badge shrink-0", ca.enabled ? "bg-lime-100 text-palm-800" : "bg-sand text-ink-mute")}>{ca.enabled ? "On" : "Off"}</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {ALERT_PERIODS.map((p) => (
          <Field key={p} label={LABEL[p]}>
            <input className="input" type="time" value={times[p] ?? ""} onChange={(e) => setTimes({ ...times, [p]: e.target.value || null })} aria-label={`${LABEL[p]} alert time`} />
          </Field>
        ))}
      </div>
      <p className="text-xs text-ink-mute">Clear a time to skip that meal. Defaults: {ALERT_PERIODS.map((p) => `${PERIOD_WORD[p]} ${DEFAULT_ALERT_TIMES[p]}`).join(", ")}.</p>
      {perm === "denied" && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-2.5 text-sm text-danger">Notifications are blocked for this site. Allow them in your browser&apos;s site settings, then turn alerts on again.</p>}
      {perm === "unsupported" && !needsHomeScreen && <p className="rounded-xl bg-sand px-4 py-2.5 text-sm text-ink-soft">{apple ? "Alerts need iOS 16.4 or newer. Update your phone in Settings, then open the app again." : "This browser can't show notifications. Try Chrome on Android."}</p>}
      {needsHomeScreen && <p className="rounded-xl bg-sand px-4 py-2.5 text-sm text-ink-soft">On iPhone and iPad, first add the app to your Home Screen (Share → Add to Home Screen), then open it from there to turn alerts on.</p>}
      {ca.enabled && !ca.pushKey && <p className="rounded-xl bg-sand px-4 py-2.5 text-sm text-ink-soft">For now, alerts show while the app is open on this phone. Alerts with the app closed need the site owner to finish setting them up.</p>}
      <div className="flex flex-wrap gap-2">
        {!ca.enabled || perm !== "granted" ? (
          <button onClick={turnOn} disabled={working || !!busy || !online || needsHomeScreen || perm === "unsupported"} className="btn-primary">{working ? <Spinner /> : <BellRing size={16} />} Turn on alerts</button>
        ) : (
          <>
            <button onClick={() => save(true, "Alert times saved.")} disabled={!!busy || !changed} className="btn-primary">Save times</button>
            <button onClick={test} disabled={!!busy || !online} className="btn-outline">{busy === "sendTestCookAlert" ? <Spinner /> : <Send size={16} />} Send a test</button>
            <button onClick={() => save(false, "Cooking alerts are off.")} disabled={!!busy} className="btn-ghost"><BellOff size={16} /> Turn off</button>
          </>
        )}
      </div>
    </section>
  );
}

/**
 * Shows the alerts while the app is open, for phones the server cannot push to (no push keys on the site, or
 * this phone did not sign up). Uses the same tag as the pushed alert, so the phone never shows the same one twice.
 */
export function CookAlertWatcher() {
  const { state } = useApp();
  const ca = state.cookAlerts;
  useEffect(() => {
    if (!ca.enabled || !supported()) return;
    let stopped = false;
    const check = async () => {
      if (stopped || (await permission()) !== "granted") return;
      const reg = await navigator.serviceWorker.getRegistration();
      if (ca.pushKey && reg && (await reg.pushManager?.getSubscription())) return; // the server pushes to this phone
      let now; try { now = localNow(ca.timeZone); } catch { now = localNow("Africa/Lagos"); }
      for (const p of duePeriods(ca.times, now.minutes)) {
        const tag = alertTag(now.day, p);
        try { if (localStorage.getItem(`nsmp_${tag}`)) continue; localStorage.setItem(`nsmp_${tag}`, "1"); } catch { /* still show it */ }
        const msg = alertMessage(p, state.slots.find((s) => s.dayOfWeek === now.weekday && s.mealPeriod === p));
        if (!msg) continue;
        if (reg) await reg.showNotification(msg.title, { body: msg.body, tag, icon: "/icon.svg", data: { url: "/home" } });
        else new Notification(msg.title, { body: msg.body, tag });
      }
    };
    void check();
    const timer = setInterval(check, 60_000);
    return () => { stopped = true; clearInterval(timer); };
  }, [ca.enabled, ca.times, ca.timeZone, ca.pushKey, state.slots]);
  return null;
}
