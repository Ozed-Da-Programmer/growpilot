import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Runs on every request:
 * 1. Refreshes the Supabase auth session (keeps cookies valid).
 * 2. Enforces protected routes: /dashboard/* and /admin/* require auth,
 *    /admin/* additionally requires role === 'admin' (checked in the layout,
 *    since role isn't available from the JWT alone without a DB read).
 */
export async function middleware(request: NextRequest) {
  const { response, user } = await updateSession(request);

  const path = request.nextUrl.pathname;
  const isProtected = path.startsWith("/dashboard") || path.startsWith("/admin");

  if (isProtected && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", path);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images|icons).*)"],
};
