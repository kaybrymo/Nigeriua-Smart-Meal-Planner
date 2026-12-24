"use client";
import { AlertCircle, Check, Eye, EyeOff, Gift, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction, signupAction, type AuthState } from "@/app/(auth)/actions";
import { cx, Spinner } from "./ui";

function ErrorBanner({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-danger-soft px-3.5 py-3 text-sm font-medium text-danger">
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function TextInput({ name, label, type = "text", icon: Icon, error, autoComplete, defaultValue, placeholder }: {
  name: string; label: string; type?: string; icon: typeof Mail; error?: string; autoComplete: string; defaultValue?: string; placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <div className="relative">
        <Icon size={16} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-ink-mute" />
        <input id={name} name={name} type={type} autoComplete={autoComplete} defaultValue={defaultValue} placeholder={placeholder} required
          aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className={cx("input pl-10", error && "input-error")} />
      </div>
      {error && <p id={`${name}-error`} role="alert" className="mt-1.5 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

function PasswordInput({ name, label, error, autoComplete, value, onChange }: {
  name: string; label: string; error?: string; autoComplete: string; value?: string; onChange?: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <div className="relative">
        <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-ink-mute" />
        <input id={name} name={name} type={show ? "text" : "password"} autoComplete={autoComplete} required value={value}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className={cx("input px-10", error && "input-error")} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-mute hover:bg-sand hover:text-ink">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <p id={`${name}-error`} role="alert" className="mt-1.5 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, {});
  return (
    <div>
      <h2 className="text-[32px] font-semibold leading-tight">Welcome back</h2>
      <p className="mb-7 mt-1.5 text-sm text-ink-soft">Sign in to see this week&apos;s timetable and shopping list.</p>
      <ErrorBanner message={state.error} />
      <form action={action} className="space-y-4" noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        <TextInput name="email" label="Email address" type="email" icon={Mail} autoComplete="email" error={state.fields?.email} defaultValue={state.values?.email} placeholder="you@example.com" />
        <PasswordInput name="password" label="Password" autoComplete="current-password" error={state.fields?.password} />
        <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-[15px]">
          {pending ? <><Spinner /> Signing in…</> : "Sign in"}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-ink-soft">
        New here? <Link href="/signup" className="font-semibold text-palm-600 hover:underline">Create an account</Link>
      </p>
    </div>
  );
}

export function SignupForm({ referral = "" }: { referral?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signupAction, {});
  const [pw, setPw] = useState("");
  const rules = [
    { ok: pw.length >= 8, text: "At least 8 characters" },
    { ok: /[A-Za-z]/.test(pw), text: "A letter" },
    { ok: /\d/.test(pw), text: "A number" },
  ];
  return (
    <div>
      <h2 className="text-[32px] font-semibold leading-tight">Create your account</h2>
      <p className="mb-7 mt-1.5 text-sm text-ink-soft">Set up your household and get your first weekly timetable in two minutes.</p>
      <ErrorBanner message={state.error} />
      <form action={action} className="space-y-4" noValidate>
        <TextInput name="name" label="Full name" icon={User} autoComplete="name" error={state.fields?.name} defaultValue={state.values?.name} placeholder="Adaeze Okafor" />
        <TextInput name="email" label="Email address" type="email" icon={Mail} autoComplete="email" error={state.fields?.email} defaultValue={state.values?.email} placeholder="you@example.com" />
        <div>
          <PasswordInput name="password" label="Password" autoComplete="new-password" error={state.fields?.password} value={pw} onChange={setPw} />
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {rules.map((r) => (
              <li key={r.text} className={cx("flex items-center gap-1 text-xs", r.ok ? "font-semibold text-palm-600" : "text-ink-mute")}>
                <Check size={13} className={r.ok ? "" : "opacity-30"} /> {r.text}
              </li>
            ))}
          </ul>
        </div>
        <PasswordInput name="confirm" label="Confirm password" autoComplete="new-password" error={state.fields?.confirm} />
        <div>
          <label htmlFor="ref" className="label">Referral code <span className="font-normal text-ink-mute">(optional)</span></label>
          <div className="relative">
            <Gift size={16} className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-ink-mute" />
            <input id="ref" name="ref" autoComplete="off" autoCapitalize="characters" maxLength={12} defaultValue={state.values?.ref ?? referral} placeholder="e.g. K7M2QXB"
              aria-invalid={!!state.fields?.ref} aria-describedby={state.fields?.ref ? "ref-error" : undefined} className={cx("input pl-10 font-mono uppercase tracking-widest", state.fields?.ref && "input-error")} />
          </div>
          {state.fields?.ref ? <p id="ref-error" role="alert" className="mt-1.5 text-xs font-medium text-danger">{state.fields.ref}</p> : <p className="mt-1.5 text-xs text-ink-mute">Got a code from a friend? You both earn a wallet reward.</p>}
        </div>
        <div>
          <label className="flex items-start gap-2.5 text-sm text-ink-soft">
            <input type="checkbox" name="terms" className="mt-0.5 h-4 w-4 rounded border-line accent-palm-600" />
            <span>I agree that my household and meal data will be stored securely to run my account.</span>
          </label>
          {state.fields?.terms && <p role="alert" className="mt-1.5 text-xs font-medium text-danger">{state.fields.terms}</p>}
        </div>
        <button type="submit" disabled={pending} className="btn-primary w-full py-3 text-[15px]">
          {pending ? <><Spinner /> Creating account…</> : "Create account"}
        </button>
      </form>
      <p className="mt-7 text-center text-sm text-ink-soft">
        Already have an account? <Link href="/login" className="font-semibold text-palm-600 hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
