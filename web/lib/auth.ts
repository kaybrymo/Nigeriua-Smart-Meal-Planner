import "server-only";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies } from "next/headers";
import { db } from "./db";
import type { SessionUser } from "./types";

export const SESSION_COOKIE = "nsmp_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const DEVICE_COOKIE = "nsmp_device";
const DEVICE_AGE = 60 * 60 * 24 * 365;

function secret(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters");
  return new TextEncoder().encode(s);
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 11);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

const sign = (claims: JWTPayload, age: number) =>
  new SignJWT(claims).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${age}s`).sign(secret());

async function readCookie(name: string): Promise<JWTPayload | null> {
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;
  try {
    return (await jwtVerify(token, secret(), { algorithms: ["HS256"] })).payload;
  } catch {
    return null;
  }
}

/** Signs this device in, and remembers it as one that has used this account (see knownDevice). */
export async function createSession(userId: string, version: number): Promise<void> {
  const jar = await cookies();
  const options = (maxAge: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge });
  jar.set(SESSION_COOKIE, await sign({ sub: userId, v: version }, MAX_AGE), options(MAX_AGE));
  // No "sub" here, so this cookie can never be used as a login.
  jar.set(DEVICE_COOKIE, await sign({ device: randomUUID(), of: userId, v: version }, DEVICE_AGE), options(DEVICE_AGE));
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The id of this device if it has signed in to this account since the last password change. */
export async function knownDevice(userId: string, version: number): Promise<string | null> {
  const c = await readCookie(DEVICE_COOKIE);
  return c && c.of === userId && c.v === version && typeof c.device === "string" ? c.device : null;
}

/** The signed-in user, re-read from the database so role changes, password changes and deletions take effect at once. */
export async function currentUser(): Promise<SessionUser | null> {
  const c = await readCookie(SESSION_COOKIE);
  if (typeof c?.sub !== "string") return null;
  // Logins made before versions were added carry none, and count as version 0.
  const version = typeof c.v === "number" ? c.v : 0;
  const d = await db();
  return d.one<SessionUser>("SELECT id, email, name, role, onboarded FROM users WHERE id = $1 AND session_version = $2", [c.sub, version]);
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function passwordProblem(pw: string): string | null {
  if (pw.length < 8) return "Use at least 8 characters.";
  if (pw.length > 72) return "Use 72 characters or fewer.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Include at least one letter and one number.";
  return null;
}
