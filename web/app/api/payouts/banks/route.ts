import { NextResponse } from "next/server";
import { marketOffResponse } from "@/lib/server/features";
import { listBanks, payoutProvider } from "@/lib/server/payouts";
import { requireUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const off = await marketOffResponse();
  if (off) return off;
  const provider = payoutProvider();
  if (!provider) return NextResponse.json({ ok: false, error: "Bank withdrawals are not switched on yet." }, { status: 503 });
  try {
    return NextResponse.json({ ok: true, banks: await listBanks(provider) });
  } catch (e) {
    console.error("bank list failed", (e as Error).message);
    return NextResponse.json({ ok: false, error: "We could not load the list of banks. Please try again." }, { status: 502 });
  }
}
