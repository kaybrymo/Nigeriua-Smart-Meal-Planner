import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendDueCookAlerts } from "@/lib/server/cook-alerts";

export const dynamic = "force-dynamic";

/**
 * Sends the cooking alerts that are due. A scheduler calls this every few minutes with
 * `Authorization: Bearer <CRON_SECRET>` (Vercel Cron sends that header itself when CRON_SECRET is set).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ ok: false, error: "CRON_SECRET is not set." }, { status: 503 });
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return NextResponse.json({ ok: false }, { status: 401 });
  const result = await sendDueCookAlerts(await db());
  return NextResponse.json({ ok: true, ...result });
}
