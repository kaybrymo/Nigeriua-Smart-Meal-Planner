import { NextResponse } from "next/server";
import { currentUser, destroySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Where a login that has ended is sent. It clears the old cookie, which would otherwise bounce between /login and /home. */
export async function GET(req: Request) {
  if (await currentUser()) return NextResponse.redirect(new URL("/home", req.url));
  await destroySession();
  return NextResponse.redirect(new URL("/login", req.url));
}
