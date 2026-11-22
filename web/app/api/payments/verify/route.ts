import { NextResponse } from "next/server";
import { db, tx } from "@/lib/db";
import { requireUser } from "@/lib/server/session";
import { settlePayment } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

/** Called when the user returns from Paystack. Confirms the payment with Paystack before crediting anything. */
export async function GET(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const reference = new URL(req.url).searchParams.get("reference") ?? "";
  if (!/^NSMP-[0-9a-f-]{36}$/.test(reference)) return NextResponse.json({ ok: false, error: "Unknown payment." }, { status: 400 });
  const mine = await (await db()).one("SELECT 1 AS ok FROM payments WHERE reference = $1 AND user_id = $2", [reference, user.id]);
  if (!mine) return NextResponse.json({ ok: false, error: "Unknown payment." }, { status: 404 });
  const result = await tx((d) => settlePayment(d, reference));
  return NextResponse.json({ ok: true, result });
}
