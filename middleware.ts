import { NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"
import type { NextRequest } from "next/server"

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })

  if (!token) {
    console.log("🔑 No token found, redirecting to login")
    return NextResponse.redirect(new URL("/auth/signin", req.nextUrl.origin))
  }

  console.log("✅ Token found:", token)
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|auth|_next|static|favicon.ico).*)"],
}
