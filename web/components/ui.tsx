"use client";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LOGO } from "@/lib/logo";

export const cx = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(" ");

export function Logo({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        {/* palm-600 turns lighter by itself in night mode; `light` is for panels that are dark green all day. */}
        <rect width="64" height="64" rx="20" fill={light ? LOGO.greenOnDark : "var(--color-palm-600)"} />
        <path fill={LOGO.cream} d={LOGO.food} />
        <path fill={LOGO.lime} fillRule="evenodd" d={LOGO.bowl} />
        <path fill={LOGO.lime} d={LOGO.foot} />
      </svg>
      <span className={cx("leading-tight", light ? "text-white" : "text-ink")}>
        <span className="block text-[16px] font-bold tracking-tight">Smart Meal Planner</span>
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
  // Kept in a ref: most callers pass a new onClose on every render, and re-running the effect below for that
  // would pull the focus out of whatever box the person is typing in.
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [open]);
  // Rendered at the end of <body>: a frosted (backdrop-filter) ancestor would otherwise trap the fixed overlay inside it.
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="anim-fade absolute inset-0 bg-palm-900/35 backdrop-blur-md" onClick={onClose} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className={cx("anim-sheet glass-strong relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[30px] pb-[env(safe-area-inset-bottom)] shadow-pop outline-none sm:rounded-[30px] sm:pb-0", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <span aria-hidden className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-ink/15 sm:hidden" />
        <div className="flex items-start justify-between gap-4 border-b border-ink/5 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[20px] font-bold text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-ink-mute">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="-mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/5 text-ink-soft transition hover:bg-ink/10 active:scale-95" aria-label="Close"><X size={17} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-ink/5 bg-surface/40 px-5 py-3.5 sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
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
        <h1 className="text-[30px] font-bold leading-tight tracking-tight text-ink sm:text-[34px]">{title}</h1>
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
      {icon && <span className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", tones[tone])}>{icon}</span>}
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
