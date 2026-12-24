"use server";
import { redirect } from "next/navigation";
import { createSession, destroySession, EMAIL_RE, hashPassword, knownDevice, passwordProblem, verifyPassword } from "@/lib/auth";
import { db, newId, tx } from "@/lib/db";
import { claimSignup, network } from "@/lib/server/limits";

export type AuthState = { error?: string; fields?: Record<string, string>; values?: { name?: string; email?: string } };

const MAX_FAILURES = 5;
const MAX_FAILURES_ALL_NETWORKS = 30;
const WINDOW_MINUTES = 15;
// Compared against when the email is unknown, so timing does not reveal which emails are registered.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("not-a-real-password-0"));

export async function signupAction(_: AuthState, form: FormData): Promise<AuthState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const values = { name, email };
  const fields: Record<string, string> = {};
  if (name.length < 2) fields.name = "Enter your full name.";
  else if (name.length > 80) fields.name = "Use 80 characters or fewer.";
  if (!EMAIL_RE.test(email) || email.length > 200) fields.email = "Enter a valid email address.";
  const pw = passwordProblem(password);
  if (pw) fields.password = pw;
  if (!pw && password !== confirm) fields.confirm = "The two passwords do not match.";
  if (form.get("terms") !== "on") fields.terms = "Please accept the terms to continue.";
  if (Object.keys(fields).length) return { fields, values };

  if (await claimSignup()) return { error: "Too many new accounts were made from this network. Please try again later.", values };

  const d = await db();
  const id = newId();
  const hash = await hashPassword(password);
  try {
    // The very first account becomes the administrator.
    await d.run(
      `INSERT INTO users (id, email, name, password_hash, role, last_login_at)
       VALUES ($1, $2, $3, $4, CASE WHEN EXISTS (SELECT 1 FROM users) THEN 'user' ELSE 'admin' END, now())`,
      [id, email, name, hash]);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") {
      return { fields: { email: "An account with this email already exists. Sign in instead." }, values };
    }
    console.error("signup failed", e);
    return { error: "We could not create your account. Please try again.", values };
  }
  await createSession(id, 0);
  redirect("/onboarding");
}

/**
 * Counts a try as failed before the password is looked at; a correct password clears it again. The lock makes
 * tries for one email take turns, so many guesses sent together cannot all get in before the first is counted.
 * Each network has its own few tries, so a stranger's wrong guesses do not lock the owner out. All networks together
 * have a higher limit, against guessing from many places; a device that signed in before is not held to that one.
 */
async function claimAttempt(email: string, device: string | null): Promise<string | null> {
  const client = device ? `device:${device}` : `net:${await network()}`;
  return tx(async (d) => {
    await d.q("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`login:${email}`]);
    const recent = await d.one<{ mine: number; strangers: number }>(
      `SELECT (count(*) FILTER (WHERE client = $2))::int AS mine, (count(*) FILTER (WHERE client IS NULL OR client NOT LIKE 'device:%'))::int AS strangers
       FROM login_attempts WHERE lower(email) = $1 AND NOT succeeded AND created_at > clock_timestamp() - interval '${WINDOW_MINUTES} minutes'`, [email, client]);
    if ((recent?.mine ?? 0) >= MAX_FAILURES || (!device && (recent?.strangers ?? 0) >= MAX_FAILURES_ALL_NETWORKS)) return null;
    await d.run("INSERT INTO login_attempts (email, succeeded, created_at, client) VALUES ($1, false, clock_timestamp(), $2)", [email, client]);
    return client;
  });
}

export async function loginAction(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const values = { email };
  if (!EMAIL_RE.test(email)) return { fields: { email: "Enter a valid email address." }, values };
  if (!password) return { fields: { password: "Enter your password." }, values };

  const d = await db();
  const user = await d.one<{ id: string; passwordHash: string; onboarded: boolean; sessionVersion: number }>("SELECT id, password_hash, onboarded, session_version FROM users WHERE lower(email) = $1", [email]);
  const client = await claimAttempt(email, user && (await knownDevice(user.id, user.sessionVersion)));
  if (!client) return { error: `Too many failed attempts. Please wait ${WINDOW_MINUTES} minutes and try again.`, values };

  const ok = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !ok) return { error: "Incorrect email or password.", values };

  await d.run("DELETE FROM login_attempts WHERE lower(email) = $1 AND NOT succeeded AND client = $2", [email, client]);
  await d.run("INSERT INTO login_attempts (email, succeeded, client) VALUES ($1, true, $2)", [email, client]);
  await d.run("UPDATE users SET last_login_at = now() WHERE id = $1", [user.id]);
  await createSession(user.id, user.sessionVersion);

  const next = String(form.get("next") ?? "");
  const safeNext = next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "";
  redirect(user.onboarded ? safeNext || "/home" : "/onboarding");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
