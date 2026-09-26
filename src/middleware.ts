import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

// First line of defence only: every admin page and action also checks the
// user's role against the database.
const SIGNED_IN_ONLY = ["/account", "/checkout", "/wishlist"];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  const isAdminPath = pathname.startsWith("/admin");
  const needsLogin = isAdminPath || SIGNED_IN_ONLY.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (needsLogin && !session) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (isAdminPath && session?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if ((pathname === "/login" || pathname === "/register") && session) {
    return NextResponse.redirect(new URL(session.role === "ADMIN" ? "/admin" : "/account", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/checkout/:path*", "/wishlist", "/login", "/register"],
};
