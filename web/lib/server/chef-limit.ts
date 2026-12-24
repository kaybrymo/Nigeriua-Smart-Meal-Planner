import "server-only";
import { tx } from "../db";

/** A whole number from an environment variable, or the default when it is missing or not a number. 0 switches the calls off. */
const limit = (name: string, dflt: number): number => {
  const v = process.env[name]?.trim();
  return v && /^\d+$/.test(v) ? Number(v) : dflt;
};
export const chefLimits = () => ({
  perMinute: limit("CHEF_PER_MINUTE", 5),
  perDay: limit("CHEF_PER_DAY", 20),
  sharedPerDay: limit("CHEF_SHARED_PER_DAY", 300),
});

/**
 * Counts one call against a bucket, before the call is made. The lock makes requests for the same bucket
 * take turns, on every server at once, so requests sent together cannot all see "one left".
 * It commits on its own, so a call that fails afterwards still counts.
 */
async function claim(bucket: string, perDay: number, perMinute = Infinity): Promise<"ok" | "minute" | "day"> {
  return tx(async (d) => {
    await d.q("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`chef:${bucket}`]);
    await d.run("DELETE FROM chef_usage WHERE bucket = $1 AND used_at <= clock_timestamp() - interval '1 day'", [bucket]);
    const used = await d.one<{ day: number; minute: number }>(
      "SELECT count(*)::int AS day, (count(*) FILTER (WHERE used_at > clock_timestamp() - interval '1 minute'))::int AS minute FROM chef_usage WHERE bucket = $1", [bucket]);
    if ((used?.day ?? 0) >= perDay) return "day";
    if ((used?.minute ?? 0) >= perMinute) return "minute";
    await d.run("INSERT INTO chef_usage (bucket, used_at) VALUES ($1, clock_timestamp())", [bucket]);
    return "ok";
  });
}

/** One question to the chef by this user. */
export const claimQuestion = (userId: string) => { const l = chefLimits(); return claim(`user:${userId}`, l.perDay, l.perMinute); };
/** One try at connecting a key. Counted apart, so someone out of questions can still connect their own key. */
export const claimKeyCheck = (userId: string) => { const l = chefLimits(); return claim(`key:${userId}`, l.perDay, l.perMinute); };
/** One call on the key everyone shares. */
export const claimShared = () => claim("shared", chefLimits().sharedPerDay);
