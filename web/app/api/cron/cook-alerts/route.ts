import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { redeemTicket, sendDueCookAlerts } from "@/lib/server/cook-alerts";

export const dynamic = "force-dynamic";

function hasSecret(auth: string): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(auth), want = Buffer.from(`Bearer ${secret}`);
  return given.length === want.length && timingSafeEqual(given, want);
}

/**
 * Sends the cooking alerts that are due. A scheduler calls this every 15 minutes or so, with either
 * - `Authorization: Ticket <id>`: a one-time ticket that our own timer (neon/cook-alert-timer) left in the database, or
 * - `Authorization: Bearer <CRON_SECRET>`: for any other scheduler, such as Vercel Cron.
 */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const ticket = /^Ticket ([0-9a-f-]{36})$/.exec(auth)?.[1];
  if (!ticket && !hasSecret(auth)) return NextResponse.json({ ok: false }, { status: 401 });
  const d = await db();
  if (ticket && !(await redeemTicket(d, ticket))) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, ...(await sendDueCookAlerts(d)) });
}
