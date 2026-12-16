import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "./lib/session-cookie.js";

/**
 * Runs before routing.
 *  - Keeps the original CRA URL `/Login` working (permanent redirect to `/login`).
 *  - Optimistic auth check: requests to protected areas without a session cookie are
 *    sent to the login page immediately. The real session/role validation happens on the
 *    server in every protected page and Server Action (see src/lib/auth.js).
 */
export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/Login" || pathname === "/LOGIN" || pathname === "/Signup") {
    const url = request.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }

  const isProtected = pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/account";
  if (isProtected && !request.cookies.has(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/Login", "/LOGIN", "/Signup", "/admin", "/admin/:path*", "/account"],
};
