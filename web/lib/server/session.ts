import "server-only";
import { NextResponse } from "next/server";
import { currentUser } from "../auth";
import type { SessionUser } from "../types";

/** Rejects cross-site POSTs: the Origin header must match the host the request was sent to. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function requireUser(): Promise<SessionUser | NextResponse> {
  const user = await currentUser();
  return user ?? NextResponse.json({ ok: false, error: "Your session has expired. Please sign in again." }, { status: 401 });
}

export const actingVendor = (req: Request) => req.headers.get("x-acting-vendor") || null;
