"use server";
import { redirect } from "next/navigation";
import { createSession, destroySession, EMAIL_RE, hashPassword, passwordProblem, verifyPassword } from "@/lib/auth";
import { db, newId } from "@/lib/db";
import { newReferralCode } from "@/lib/server/wallet";

export type AuthState = { error?: string; fields?: Record<string, string>; values?: { name?: string; email?: string; ref?: string } };

const MAX_FAILURES = 5;
const WINDOW_MINUTES = 15;
// Compared against when the email is unknown, so timing does not reveal which emails are registered.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("not-a-real-password-0"));

export async function signupAction(_: AuthState, form: FormData): Promise<AuthState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const ref = String(form.get("ref") ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  const values = { name, email, ref };
  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your full name.";
  else if (name.length > 80) fields.name = "Use 80 characters or fewer.";
  if (!EMAIL_RE.test(email) || email.length > 200) fields.email = "Enter a valid email address.";
  const pw = passwordProblem(password);
  if (pw) fields.password = pw;
  if (!pw && password !== confirm) fields.confirm = "The two passwords do not match.";
  if (form.get("terms") !== "on") fields.terms = "Please accept the terms to continue.";
  if (Object.keys(fields).length) return { fields, values };

  const d = await db();
  const referrer = ref ? await d.one<{ id: string }>("SELECT id FROM users WHERE referral_code = $1", [ref]) : null;
  if (ref && !referrer) return { fields: { ref: "We do not recognise that referral code. Check it, or leave the box empty." }, values };
  const id = newId();
  const hash = await hashPassword(password);
  try {
    // The very first account becomes the administrator.
    await d.run(
      `INSERT INTO users (id, email, name, password_hash, role, last_login_at, referral_code)
       VALUES ($1, $2, $3, $4, CASE WHEN EXISTS (SELECT 1 FROM users) THEN 'user' ELSE 'admin' END, now(), $5)`,
      [id, email, name, hash, newReferralCode()]);
    if (referrer) await d.run("INSERT INTO referrals (id, referrer_id, referred_id) VALUES ($1, $2, $3) ON CONFLICT (referred_id) DO NOTHING", [newId(), referrer.id, id]);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") {
      return { fields: { email: "An account with this email already exists. Sign in instead." }, values };
    }
    console.error("signup failed", e);
    return { error: "We could not create your account. Please try again.", values };
  }
  await createSession(id);
  redirect("/onboarding");
}

export async function loginAction(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const values = { email };
  if (!EMAIL_RE.test(email)) return { fields: { email: "Enter a valid email address." }, values };
  if (!password) return { fields: { password: "Enter your password." }, values };

  const d = await db();
  const recent = await d.one<{ n: number }>(
    `SELECT count(*)::int AS n FROM login_attempts WHERE lower(email) = $1 AND NOT succeeded AND created_at > now() - interval '${WINDOW_MINUTES} minutes'`, [email]);
  if ((recent?.n ?? 0) >= MAX_FAILURES) {
    return { error: `Too many failed attempts. Please wait ${WINDOW_MINUTES} minutes and try again.`, values };
  }

  const user = await d.one<{ id: string; passwordHash: string; onboarded: boolean }>("SELECT id, password_hash, onboarded FROM users WHERE lower(email) = $1", [email]);
  const ok = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));
  await d.run("INSERT INTO login_attempts (email, succeeded) VALUES ($1, $2)", [email, !!user && ok]);
  if (!user || !ok) return { error: "Incorrect email or password.", values };

  await d.run("DELETE FROM login_attempts WHERE lower(email) = $1 AND NOT succeeded", [email]);
  await d.run("UPDATE users SET last_login_at = now() WHERE id = $1", [user.id]);
  await createSession(user.id);

  const next = String(form.get("next") ?? "");
  const safeNext = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "";
  redirect(user.onboarded ? safeNext || "/home" : "/onboarding");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
