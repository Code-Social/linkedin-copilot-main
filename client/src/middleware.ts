import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const serverUrl = (
    process.env.SERVER_URL ||
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000"
  ).replace(/\/$/, "");

  const target = new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, serverUrl);
  return NextResponse.rewrite(target);
}

export const config = {
  matcher: "/api/:path*",
};
