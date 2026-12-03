import { NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  if (!request.cookies.get("admin_session")?.value) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    )
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*"],
}
