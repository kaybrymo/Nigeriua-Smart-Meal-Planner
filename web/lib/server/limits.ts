import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "../db";

/** A whole number from an environment variable, or the default when it is missing or not a number. */
export const limit = (name: string, dflt: number): number => {
  const v = process.env[name]?.trim();
  return v && /^\d+$/.test(v) ? Number(v) : dflt;
};

const MINUTE = 60, HOUR = 3600, DAY = 86_400;
type Window = { bucket: string; seconds: number; max: number };

/**
 * Counts one use against each window and returns the seconds to wait, or 0 when it is allowed. A window starts at its
 * first use. It is one statement on one row per window, so uses sent together, on any server, are all counted.
 */
async function claim(windows: Window[]): Promise<number> {
  const rows = await (await db()).q<{ bucket: string; used: number; wait: number }>(
    `INSERT INTO rate_limits AS r (bucket, ends_at, used)
     SELECT b, clock_timestamp() + make_interval(secs => s), 1 FROM unnest($1::text[], $2::int[]) AS w(b, s)
     ON CONFLICT (bucket) DO UPDATE SET
       used = CASE WHEN r.ends_at <= clock_timestamp() THEN 1 ELSE r.used + 1 END,
       ends_at = CASE WHEN r.ends_at <= clock_timestamp() THEN EXCLUDED.ends_at ELSE r.ends_at END
     RETURNING bucket, used, greatest(1, ceil(extract(epoch FROM ends_at - clock_timestamp())))::int AS wait`,
    [windows.map((w) => w.bucket), windows.map((w) => w.seconds)]);
  return Math.max(0, ...rows.filter((r) => r.used > windows.find((w) => w.bucket === r.bucket)!.max).map((r) => r.wait));
}

/** An IPv6 home or phone gets a whole /64 block of addresses, so the block counts as one network. */
function block(ip: string): string {
  const v4 = ip.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (v4 || !ip.includes(":")) return v4 ? v4[1] : ip;
  const [head, tail] = ip.toLowerCase().split("::").map((x) => (x ? x.split(":") : []));
  const all = tail ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill("0"), ...tail] : head;
  return all.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":");
}

/** The network a request comes from, scrambled so no address is kept. Vercel sets these headers itself; visitors cannot. */
export async function network(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`network:${block(ip.trim())}`).digest("base64url").slice(0, 22);
}

/** One new account from this network. Many homes can share one phone network, so this is not set very low. */
export async function claimSignup(): Promise<number> {
  const from = await network();
  await (await db()).run("DELETE FROM rate_limits WHERE ends_at < now() - interval '1 day'");
  return claim([
    { bucket: `signup-hour:${from}`, seconds: HOUR, max: limit("SIGNUPS_PER_HOUR", 10) },
    { bucket: `signup-day:${from}`, seconds: DAY, max: limit("SIGNUPS_PER_DAY", 30) },
  ]);
}

/** The online search asks other people's free servers, so all administrators together get one a minute. */
export const claimDishSearch = (): Promise<number> => claim([{ bucket: "find-dishes", seconds: MINUTE, max: 1 }]);

/** Refuses a signed-in person who sends far more than anyone could by hand. Null means carry on. */
export async function tooMany(userId: string, kind: "change" | "read"): Promise<NextResponse | null> {
  const perMinute = { bucket: `${kind}-minute:${userId}`, seconds: MINUTE, max: limit("REQUESTS_PER_MINUTE", 120) };
  const wait = await claim(kind === "read" ? [perMinute] : [perMinute, { bucket: `change-day:${userId}`, seconds: DAY, max: limit("CHANGES_PER_DAY", 3000) }]);
  if (!wait) return null;
  const when = wait <= MINUTE ? "in a minute" : "later";
  return NextResponse.json({ ok: false, error: `That was a lot at once. Please try again ${when}.` }, { status: 429, headers: { "retry-after": String(wait) } });
}
