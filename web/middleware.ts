import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const PUBLIC = ["/login", "/signup"];

async function signedIn(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get("nsmp_session")?.value;
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const authed = await signedIn(req);
  const isPublic = PUBLIC.includes(pathname);
  // Signed-out visitors see the landing page at "/"; signed-in people go straight to their week.
  if (pathname === "/") return authed ? NextResponse.redirect(new URL("/home", req.url)) : NextResponse.next();
  if (pathname === "/credits") return NextResponse.next(); // the photo licences ask for credits anyone can read
  if (!authed && !isPublic) {
    const url = new URL("/login", req.url);
    if (pathname !== "/home") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (authed && isPublic) return NextResponse.redirect(new URL("/home", req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|sw.js|opengraph-image|twitter-image|\\.well-known|.*\\.(?:png|jpg|svg|ico|webp)$).*)"],
};
