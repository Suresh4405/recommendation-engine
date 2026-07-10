import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";

// Runs on every request. If the visitor doesn't already have a guestId
// cookie, we set one that lasts a year. This is how we recognize a
// "returning visitor" without any login/signup.
export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Gate every /admin page except the login page itself behind a session
  // cookie set only after the correct password is submitted.
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const session = request.cookies.get("admin_session");
    if (!session || session.value !== process.env.ADMIN_SECRET) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  const response = NextResponse.next();
  const existing = request.cookies.get("guestId");

  if (!existing) {
    response.cookies.set("guestId", uuidv4(), {
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: false, // readable client-side so we can send it in GraphQL calls
      sameSite: "lax",
      path: "/",
    });
  }

  return response;
}


export const config = {
  matcher: "/((?!api|_next/static|_next/image|favicon.ico).*)",
};
