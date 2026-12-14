import { NextResponse } from "next/server";
import { marketOffResponse } from "@/lib/server/features";
import { db } from "@/lib/db";
import { requireUser, sameOrigin } from "@/lib/server/session";
import { enabledProviders, nairaText, startTopup, TOPUP_MAX_KOBO, TOPUP_MIN_KOBO, toKobo } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

/** Starts a wallet top-up and returns the gateway's checkout address to send the user to. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "Request blocked." }, { status: 403 });
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const off = await marketOffResponse();
  if (off) return off;
  const providers = enabledProviders();
  if (!providers.length) return NextResponse.json({ ok: false, error: "Card and bank payments are not switched on yet. Please try again later." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const provider = providers.find((p) => p === body.provider) ?? providers[0];
  const naira = Number(body.amount);
  const kobo = Number.isFinite(naira) ? toKobo(naira) : NaN;
  if (!Number.isInteger(kobo) || kobo < TOPUP_MIN_KOBO || kobo > TOPUP_MAX_KOBO) {
    return NextResponse.json({ ok: false, error: `Enter an amount between ${nairaText(TOPUP_MIN_KOBO)} and ${nairaText(TOPUP_MAX_KOBO)}.` }, { status: 400 });
  }
  const origin = new URL(req.headers.get("origin")!).origin;
  try {
    const url = await startTopup(await db(), user, kobo, `${origin}/wallet`, provider);
    return NextResponse.json({ ok: true, url });
  } catch (e) {
    console.error("top-up could not be started", (e as Error).message);
    return NextResponse.json({ ok: false, error: "We could not reach the payment provider. Please try again." }, { status: 502 });
  }
}
