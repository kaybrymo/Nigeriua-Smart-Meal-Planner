import { NextResponse } from "next/server";
import { marketOffResponse } from "@/lib/server/features";
import { checkWithdrawal, sendWithdrawal } from "@/lib/server/payouts";
import { requireUser, sameOrigin } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/** Administrator actions on a withdrawal that talk to the gateway: approve-and-send, and check status. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "Request blocked." }, { status: 403 });
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const off = await marketOffResponse();
  if (off) return off;
  if (user.role !== "admin") return NextResponse.json({ ok: false, error: "Administrator access is required." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ ok: false, error: "Missing withdrawal." }, { status: 400 });
  if (body.action === "approve") {
    const r = await sendWithdrawal(id, user.id);
    return NextResponse.json({ ok: r.status !== "error", ...(r.status === "error" ? { error: r.message } : { message: r.message, status: r.status }) });
  }
  if (body.action === "check") {
    const status = await checkWithdrawal(id);
    return NextResponse.json({ ok: true, status });
  }
  return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
}
