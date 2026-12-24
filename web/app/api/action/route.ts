import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { ActionError, CATALOG_ACTIONS, runAction } from "@/lib/server/actions";
import { tooMany } from "@/lib/server/limits";
import { forgetCatalog, loadCatalog, loadState } from "@/lib/server/state";
import { actingVendor, requireUser, sameOrigin } from "@/lib/server/session";

export const dynamic = "force-dynamic";
/** Far more than any screen sends; the largest is a vendor's price list. */
const MAX_BODY = 1_000_000;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ ok: false, error: "Request blocked." }, { status: 403 });
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const busy = await tooMany(user.id, "change");
  if (busy) return busy;

  let body: { type?: unknown; payload?: unknown };
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return NextResponse.json({ ok: false, error: "That is too much to send at once." }, { status: 413 });
    body = JSON.parse(text) ?? {};
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const type = typeof body.type === "string" ? body.type : "";
  const payload = body.payload && typeof body.payload === "object" ? (body.payload as Record<string, unknown>) : {};
  const acting = actingVendor(req);

  try {
    const data = await runAction(user, type, payload, acting);
    if (CATALOG_ACTIONS.has(type)) forgetCatalog();
    const d = await db();
    const fresh = (await currentUser()) ?? user;
    const [state, catalog] = await Promise.all([loadState(d, fresh, acting), CATALOG_ACTIONS.has(type) ? loadCatalog(d) : null]);
    return NextResponse.json({ ok: true, data: data ?? null, state, catalog });
  } catch (e) {
    if (e instanceof ActionError) return NextResponse.json({ ok: false, error: e.message }, { status: 400 });
    console.error(`action ${type} failed`, e);
    return NextResponse.json({ ok: false, error: "Something went wrong on our side. Please try again." }, { status: 500 });
  }
}
