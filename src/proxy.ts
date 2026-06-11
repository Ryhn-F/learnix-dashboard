import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const protectedUrl = ["/dashboard"];
const publicRoute = ["/login", "/register", "/"];

export default async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedPath = protectedUrl.includes(path);
  const isPublicPath = publicRoute.includes(path);

  const cookie = (await cookies()).get("token")?.value;
  const isCookieSet = !!cookie;

  // if (
  //   (isProtectedPath && !isCookieSet) ||
  //   (!isCookieSet && !req.nextUrl.pathname.startsWith("/login"))
  // ) {
  //   return NextResponse.redirect(new URL("/login", req.nextUrl));
  // }

  // if (
  //   isPublicPath &&
  //   isCookieSet &&
  //   !req.nextUrl.pathname.startsWith("/dashboard")
  // ) {
  //   return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
