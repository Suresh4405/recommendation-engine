import { NextResponse } from "next/server";

export async function POST(request) {
  const { password } = await request.json();

  if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("admin_session", process.env.ADMIN_SECRET, {
    maxAge: 60 * 60 * 8, // 8 hour session
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return response;
}
