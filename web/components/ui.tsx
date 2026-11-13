"use client";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

export const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");

export function Logo({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="16" fill={light ? "#faf8f5" : "#1e6f42"} />
        <circle cx="32" cy="34" r="17" fill="none" stroke={light ? "#d97706" : "#fbbf24"} strokeWidth="3.5" />
        <circle cx="32" cy="34" r="9" fill={light ? "#1e6f42" : "#faf8f5"} />
        <path d="M32 8c5 4 6 9 0 13c-6-4-5-9 0-13z" fill="#e67e22" />
      </svg>
      <span className={cx("leading-tight", light ? "text-white" : "text-ink")}>
        <span className="display block text-[17px] font-semibold">Smart Meal Planner</span>
        <span className={cx("block text-[10px] font-bold uppercase tracking-[0.18em]", light ? "text-white/70" : "text-ink-mute")}>Nigerian kitchen</span>
      </span>
    </span>
  );
}

export function Modal({ open, onClose, title, subtitle, children, footer, wide = false }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="anim-fade absolute inset-0 bg-palm-900/50 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className={cx("anim-pop relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-pop outline-none sm:rounded-3xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl font-semibold text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-ink-mute">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="btn-ghost -mr-2 rounded-full p-2" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-ivory px-5 py-3.5 sm:px-6">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {error ? <span role="alert" className="mt-1.5 block text-xs font-medium text-danger">{error}</span> : hint ? <span className="mt-1.5 block text-xs text-ink-mute">{hint}</span> : null}
    </label>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}
        <h1 className="text-[28px] font-semibold leading-tight text-ink sm:text-[34px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="no-print flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Empty({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      {icon && <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-palm-50 text-palm-600">{icon}</div>}
      <p className="display text-lg font-semibold text-ink">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-ink-mute">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({ size = 16 }: { size?: number }) {
  return <span className="inline-block animate-spin rounded-full border-2 border-current border-r-transparent align-[-2px]" style={{ width: size, height: size }} aria-hidden />;
}

export function Stat({ label, value, tone = "palm", icon }: { label: string; value: ReactNode; tone?: "palm" | "suya" | "gold" | "ink"; icon?: ReactNode }) {
  const tones = { palm: "bg-palm-50 text-palm-700", suya: "bg-suya-50 text-suya-700", gold: "bg-gold-100 text-gold-600", ink: "bg-sand text-ink-soft" };
  return (
    <div className="card flex items-center gap-3.5 p-4">
      {icon && <span className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-xl", tones[tone])}>{icon}</span>}
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-ink-mute">{label}</p>
        <p className="display truncate text-2xl font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}

export const PERIOD_STYLE: Record<string, { label: string; cls: string }> = {
  BREAKFAST: { label: "Breakfast", cls: "bg-gold-100 text-gold-600" },
  LUNCH: { label: "Lunch", cls: "bg-palm-100 text-palm-700" },
  DINNER: { label: "Dinner", cls: "bg-suya-100 text-suya-700" },
  DRINK: { label: "Drink", cls: "bg-sky-100 text-sky-700" },
};

/** A date in the visitor's own timezone. The server renders in UTC, so the text may differ until the page loads. */
export function When({ iso }: { iso: string | null }) {
  if (!iso) return null;
  return <time dateTime={iso} suppressHydrationWarning>{new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</time>;
}
