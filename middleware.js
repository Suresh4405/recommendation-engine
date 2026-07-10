import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";

export function middleware(request) {

  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const session = request.cookies.get("admin_session");
    if (!session || session.value !== process.env.ADMIN_SECRET) 
      {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }
  const response = NextResponse.next();
  const existing = request.cookies.get("guestId");
// cookies store for a year
  if (!existing) {
    response.cookies.set("guestId", uuidv4(), {
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: false,
      sameSite: "lax",
      path: "/",
    }
  );
  }

  return response;
}

export const config = {
  matcher: "/((?!api|_next/static|_next/image|favicon.ico).*)",
};
