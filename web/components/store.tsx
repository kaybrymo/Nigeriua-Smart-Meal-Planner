"use client";
import { CheckCircle2, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LOCAL, loadQueue, loadSaved, replay, save, saveQueue, type QueuedChange } from "@/lib/offline";
import { avoidFrom, slotConflicts } from "@/lib/avoid";
import { SMALL_PHOTOS } from "@/lib/food-photos";
import type { AppState, Catalog, MealSlot } from "@/lib/types";

type Toast = { id: number; kind: "ok" | "error"; text: string };
type ActOptions = { success?: string; silent?: boolean; /** Applied to the screen at once, then replaced by the server result (or rolled back on failure). */ optimistic?: (s: AppState) => AppState };
type Store = {
  state: AppState;
  /** Planned dishes left out of `state.slots` because they hold a food the household never eats. */
  held: Held[];
  catalog: Catalog;
  /** Name of the action currently running, for button spinners. */
  busy: string | null;
  act: <T = unknown>(type: string, payload?: Record<string, unknown>, opts?: ActOptions) => Promise<{ ok: boolean; data?: T }>;
  refresh: () => Promise<void>;
  toast: (text: string, kind?: "ok" | "error") => void;
  actingVendorId: string | null;
  setActingVendor: (id: string | null) => void;
  /** False while the phone has no network. */
  online: boolean;
  /** Changes made offline that the server has not received yet. */
  pending: number;
  syncing: boolean;
};

export type Held = { slot: MealSlot; foods: string[] };

const Ctx = createContext<Store | null>(null);
const ACTING_KEY = "nsmp_acting_vendor";
const OFFLINE_MSG = "You're offline. This needs a connection, so try again when you're back online.";

class Offline extends Error {}
class SignedOut extends Error {}
/** The server asked this phone to slow down. */
class Busy extends Error {}
const BUSY_MSG = "That was a lot at once. Your changes are kept and will be saved shortly.";

export function AppProvider({ initialState, initialCatalog, children }: { initialState: AppState; initialCatalog: Catalog; children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [catalog, setCatalog] = useState(initialCatalog);
  const [busy, setBusy] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [actingVendorId, setActing] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [ready, setReady] = useState(false);
  const actingRef = useRef<string | null>(null);
  const userId = initialState.user.id;
  // The queue lives in a ref (and on the phone) so changes made in quick succession are never lost between renders.
  const queue = useRef<QueuedChange[]>([]);
  /** The last try to send the queue was turned away because too much was sent at once. */
  const slowed = useRef(false);
  const flushing = useRef<Promise<void> | null>(null);

  const toast = useCallback((text: string, kind: "ok" | "error" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3200);
  }, []);

  const headers = useCallback((): Record<string, string> => {
    const h: Record<string, string> = { "content-type": "application/json" };
    if (actingRef.current) h["x-acting-vendor"] = actingRef.current;
    return h;
  }, []);

  const setQueue = useCallback((q: QueuedChange[]) => {
    queue.current = q;
    saveQueue(userId, q);
    setPending(q.length);
  }, [userId]);

  /** A state from the server, with any changes it has not received yet laid back on top. */
  const fromServer = useCallback((s: AppState) => setState(replay(s, queue.current)), []);

  const post = useCallback(async (type: string, payload: Record<string, unknown>) => {
    let res: Response;
    try {
      res = await fetch("/api/action", { method: "POST", headers: headers(), body: JSON.stringify({ type, payload }) });
    } catch {
      throw new Offline();
    }
    if (res.status === 401) throw new SignedOut();
    const json = await res.json().catch(() => null);
    // No JSON usually means a proxy or captive-portal page rather than our server: treat it as offline.
    if (!json) throw new Offline();
    if (res.status === 429) throw new Busy(json.error);
    return json as { ok: boolean; error?: string; state?: AppState; catalog?: Catalog; data?: unknown };
  }, [headers]);

  /** Sends queued offline changes to the server, oldest first. Stops at the first network failure and keeps the rest. */
  const flush = useCallback((): Promise<void> => {
    if (flushing.current) return flushing.current;
    if (!queue.current.length) return Promise.resolve();
    const run = (async () => {
      setSyncing(true);
      slowed.current = false;
      // Only changes that had to wait for the network are announced; an ordinary tap already showed its own message.
      let sent = 0;
      try {
        while (queue.current.length) {
          const [next, ...rest] = queue.current;
          const json = await post(next.type, next.payload);
          setQueue(rest);
          if (!json.ok) toast(`${next.waited ? "A change made offline" : "That change"} could not be saved: ${json.error || "it was refused."}`, "error");
          else if (next.waited) sent++;
          if (json.state) fromServer(json.state);
        }
        setOnline(true);
        if (sent) toast(sent === 1 ? "Your offline change is saved." : `Your ${sent} offline changes are saved.`);
      } catch (e) {
        if (e instanceof SignedOut) window.location.href = "/api/signed-out";
        // Kept in the queue: the regular refresh tries again.
        else if (e instanceof Busy) slowed.current = true;
        else { setOnline(false); setQueue(queue.current.map((c) => (c.waited ? c : { ...c, waited: true }))); }
      } finally {
        setSyncing(false);
        flushing.current = null;
      }
    })();
    flushing.current = run;
    return run;
  }, [post, setQueue, toast, fromServer]);

  const refresh = useCallback(async () => {
    if (queue.current.length) { await flush(); if (queue.current.length) return; }
    try {
      const res = await fetch("/api/state", { headers: headers(), cache: "no-store" });
      if (res.status === 401) { window.location.href = "/api/signed-out"; return; }
      const json = await res.json();
      if (json.ok) { fromServer(json.state); setOnline(true); }
    } catch { setOnline(false); /* keep showing what is saved on the phone */ }
  }, [headers, flush, fromServer]);

  const act = useCallback<Store["act"]>(async (type, payload = {}, opts = {}) => {
    const local = LOCAL[type];
    // Changes the phone can make on its own are saved on the phone first, then sent in order.
    if (local) {
      const p = local.prepare ? local.prepare(state, payload) : payload;
      setState((s) => local.apply(s, p));
      setQueue([...queue.current, { type, payload: p }]);
      if (opts.success && !opts.silent) toast(opts.success);
      void flush();
      return { ok: true };
    }
    if (!navigator.onLine) { toast(OFFLINE_MSG, "error"); return { ok: false }; }
    // Everything else needs the server, after any offline changes have reached it.
    await flush();
    if (queue.current.length) { toast(slowed.current ? BUSY_MSG : OFFLINE_MSG, "error"); return { ok: false }; }
    if (opts.optimistic) setState(opts.optimistic);
    else setBusy(type);
    try {
      const json = await post(type, payload);
      if (!json.ok) { toast(json.error || "Something went wrong.", "error"); if (opts.optimistic) void refresh(); return { ok: false }; }
      if (json.state) fromServer(json.state);
      if (json.catalog) setCatalog(json.catalog);
      setOnline(true);
      if (opts.success && !opts.silent) toast(opts.success);
      return { ok: true, data: json.data as never };
    } catch (e) {
      if (e instanceof SignedOut) { window.location.href = "/api/signed-out"; return { ok: false }; }
      if (e instanceof Busy) toast(e.message, "error");
      else { setOnline(false); toast(OFFLINE_MSG, "error"); }
      if (opts.optimistic) void refresh();
      return { ok: false };
    } finally {
      if (!opts.optimistic) setBusy(null);
    }
  }, [state, setQueue, toast, flush, post, refresh, fromServer]);

  const setActingVendor = useCallback((id: string | null) => {
    actingRef.current = id;
    setActing(id);
    try { if (id) sessionStorage.setItem(ACTING_KEY, id); else sessionStorage.removeItem(ACTING_KEY); } catch { /* private mode */ }
    void refresh();
  }, [refresh]);

  // On start: use whichever is newer, the page from the server or the copy saved on this phone,
  // then send anything that was changed offline last time.
  useEffect(() => {
    // Anything still queued from last time was made offline.
    queue.current = loadQueue(userId).map((c) => ({ ...c, waited: true }));
    setPending(queue.current.length);
    const saved = loadSaved(userId);
    if (saved && saved.state.serverTime >= initialState.serverTime) {
      setState(saved.state);
      setCatalog(saved.catalog);
    } else if (queue.current.length) {
      setState(replay(initialState, queue.current));
    }
    setOnline(navigator.onLine);
    setReady(true);
    let acting: string | null = null;
    try { acting = sessionStorage.getItem(ACTING_KEY); } catch { /* private mode */ }
    if (acting) { actingRef.current = acting; setActing(acting); }
    if (acting || queue.current.length) void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the copy on the phone up to date.
  useEffect(() => { if (ready) save(state, catalog); }, [ready, state, catalog]);

  // Sync when the network comes back, and keep notifications fresh while the tab is open.
  useEffect(() => {
    const back = () => { setOnline(true); void refresh(); };
    const gone = () => setOnline(false);
    const tick = () => { if (document.visibilityState === "visible" && navigator.onLine) void refresh(); };
    const timer = setInterval(tick, 45_000);
    window.addEventListener("online", back);
    window.addEventListener("offline", gone);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(timer); window.removeEventListener("online", back); window.removeEventListener("offline", gone); document.removeEventListener("visibilitychange", tick); };
  }, [refresh]);

  // Lets the app open with no network: the service worker keeps the pages and their files on the phone.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").then(async () => {
      const reg = await navigator.serviceWorker.ready;
      reg.active?.postMessage({ type: "warm", urls: ["/home", "/plan", "/pantry", "/shopping", "/explore", "/history", "/tv", "/notifications", "/profile"] });
    }).catch(() => { /* the app still works online without it */ });
  }, []);

  // The small dish pictures (about 0.4 MB in all) are fetched quietly once the screen is up, so they are there when scrolling or searching.
  useEffect(() => {
    const line = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (line?.saveData) return;
    const timer = setTimeout(() => { for (const src of SMALL_PHOTOS) fetch(src, { priority: "low" } as RequestInit).catch(() => { /* it loads when it is shown */ }); }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // A planned dish with something the household never eats is held back from every screen until it is replaced.
  const { visible, held } = useMemo(() => {
    const avoid = avoidFrom(state.preferences);
    const out: Held[] = avoid.active ? state.slots.filter((s) => !s.isCompleted).map((slot) => ({ slot, foods: slotConflicts(avoid, slot, catalog) })).filter((x) => x.foods.length) : [];
    if (!out.length) return { visible: state, held: out };
    const ids = new Set(out.map((x) => x.slot.id));
    return { visible: { ...state, slots: state.slots.filter((s) => !ids.has(s.id)) }, held: out };
  }, [state, catalog]);

  const value = useMemo(() => ({ state: visible, held, catalog, busy, act, refresh, toast, actingVendorId, setActingVendor, online, pending, syncing }),
    [visible, held, catalog, busy, act, refresh, toast, actingVendorId, setActingVendor, online, pending, syncing]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-8" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`anim-pop pointer-events-auto flex max-w-md items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-pop ${t.kind === "error" ? "bg-danger" : "bg-palm-800"}`}>
            {t.kind === "error" ? <XCircle size={17} className="shrink-0" /> : <CheckCircle2 size={17} className="shrink-0" />}
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useApp(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}
