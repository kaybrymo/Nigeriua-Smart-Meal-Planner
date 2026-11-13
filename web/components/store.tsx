"use client";
import { CheckCircle2, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { AppState, Catalog } from "@/lib/types";

type Toast = { id: number; kind: "ok" | "error"; text: string };
type ActOptions = { success?: string; silent?: boolean; /** Applied to the screen at once, then replaced by the server result (or rolled back on failure). */ optimistic?: (s: AppState) => AppState };
type Store = {
  state: AppState;
  catalog: Catalog;
  /** Name of the action currently running, for button spinners. */
  busy: string | null;
  act: <T = unknown>(type: string, payload?: Record<string, unknown>, opts?: ActOptions) => Promise<{ ok: boolean; data?: T }>;
  refresh: () => Promise<void>;
  toast: (text: string, kind?: "ok" | "error") => void;
  actingVendorId: string | null;
  setActingVendor: (id: string | null) => void;
};

const Ctx = createContext<Store | null>(null);
const ACTING_KEY = "nsmp_acting_vendor";

export function AppProvider({ initialState, initialCatalog, children }: { initialState: AppState; initialCatalog: Catalog; children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [catalog, setCatalog] = useState(initialCatalog);
  const [busy, setBusy] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [actingVendorId, setActing] = useState<string | null>(null);
  const actingRef = useRef<string | null>(null);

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

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { headers: headers(), cache: "no-store" });
      if (res.status === 401) { window.location.href = "/login"; return; }
      const json = await res.json();
      if (json.ok) setState(json.state);
    } catch { /* offline: keep current state */ }
  }, [headers]);

  const act = useCallback<Store["act"]>(async (type, payload = {}, opts = {}) => {
    if (opts.optimistic) setState(opts.optimistic);
    else setBusy(type);
    const rollback = () => { if (opts.optimistic) void refresh(); };
    try {
      const res = await fetch("/api/action", { method: "POST", headers: headers(), body: JSON.stringify({ type, payload }) });
      if (res.status === 401) { window.location.href = "/login"; return { ok: false }; }
      const json = await res.json().catch(() => ({ ok: false, error: "Unexpected response from the server." }));
      if (!json.ok) { toast(json.error || "Something went wrong.", "error"); rollback(); return { ok: false }; }
      setState(json.state);
      if (json.catalog) setCatalog(json.catalog);
      if (opts.success && !opts.silent) toast(opts.success);
      return { ok: true, data: json.data };
    } catch {
      toast("You appear to be offline. Check your connection and try again.", "error");
      rollback();
      return { ok: false };
    } finally {
      if (!opts.optimistic) setBusy(null);
    }
  }, [headers, toast, refresh]);

  const setActingVendor = useCallback((id: string | null) => {
    actingRef.current = id;
    setActing(id);
    try { if (id) sessionStorage.setItem(ACTING_KEY, id); else sessionStorage.removeItem(ACTING_KEY); } catch { /* private mode */ }
    void refresh();
  }, [refresh]);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = sessionStorage.getItem(ACTING_KEY); } catch { /* private mode */ }
    if (saved && initialState.user.role === "admin") { actingRef.current = saved; setActing(saved); void refresh(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep notifications and orders fresh while the tab is open.
  useEffect(() => {
    const tick = () => { if (document.visibilityState === "visible") void refresh(); };
    const timer = setInterval(tick, 45_000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, [refresh]);

  const value = useMemo(() => ({ state, catalog, busy, act, refresh, toast, actingVendorId, setActingVendor }), [state, catalog, busy, act, refresh, toast, actingVendorId, setActingVendor]);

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
