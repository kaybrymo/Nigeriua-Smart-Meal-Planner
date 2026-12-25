import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loadCatalog, loadState } from "@/lib/server/state";
import { tooMany } from "@/lib/server/limits";
import { actingVendor, requireUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const busy = await tooMany(user.id, "read");
  if (busy) return busy;
  const d = await db();
  const wantCatalog = new URL(req.url).searchParams.get("catalog") === "1";
  const [state, catalog] = await Promise.all([loadState(d, user, actingVendor(req)), wantCatalog ? loadCatalog(d, user.role === "admin") : null]);
  return NextResponse.json({ ok: true, state, catalog });
}
