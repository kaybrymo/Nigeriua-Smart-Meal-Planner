// The timer for cook alerts: a small Neon Function that Neon runs on a schedule and that asks the website to
// send the alerts that are due. It is deployed to the live database's main branch as "cookalerts".
//
// It proves who it is with a one-time ticket: it writes one to the database, and the website uses it up. So there
// is no shared password to keep. Neon gives the function its DATABASE_URL; the only setting is SITE_URL.
//
// Schedule: "*/15 4-20 * * *" (UTC), every 15 minutes from 05:00 to 21:45 in Nigeria. Do not run it much more
// often: each run keeps the database awake for at least 5 minutes, and on Neon's free plan a database that never
// sleeps uses up its monthly allowance and is switched off.
import { randomUUID } from "node:crypto";

// Neon answers single queries over HTTPS, so this needs no database package.
async function sql(query, params = []) {
  const url = process.env.DATABASE_URL;
  const host = new URL(url).hostname.replace(/^[^.]+\./, "api.");
  const res = await fetch(`https://${host}/sql`, {
    method: "POST", headers: { "Neon-Connection-String": url }, body: JSON.stringify({ query, params }), signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`database answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

export default {
  async fetch(request) {
    // Neon removes x-neon-* headers from public requests, so only its own scheduler can pass this check.
    const id = request.headers.get("x-neon-trigger-invocation-id");
    const body = await request.json().catch(() => null);
    if (!id || body?.invocation_id !== id) return new Response("Not allowed", { status: 401 });

    try {
      const ticket = randomUUID();
      await sql("DELETE FROM cook_alert_tickets WHERE created_at < now() - interval '1 hour'");
      await sql("INSERT INTO cook_alert_tickets (id) VALUES ($1)", [ticket]);
      const res = await fetch(`${process.env.SITE_URL}/api/cron/cook-alerts`, {
        headers: { authorization: `Ticket ${ticket}` }, signal: AbortSignal.timeout(60_000),
      });
      const result = (await res.text()).slice(0, 300);
      console.log(`cook alerts: ${res.status} ${result}`);
      return new Response(result, { status: res.ok ? 200 : 502 });
    } catch (e) {
      console.error(`cook alerts failed: ${e.message}`);
      return new Response("Failed", { status: 502 });
    }
  },
};
