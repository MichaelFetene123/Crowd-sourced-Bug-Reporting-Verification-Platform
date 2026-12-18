import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth/auth.config";

const { auth } = NextAuth(authConfig);

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/admin",
  "/tester",
  "/developer",
  "/projects",
  "/bug-reports",
  "/notifications",
  "/profile",
];

const AUTH_ROUTES = ["/login", "/register"];

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;
  const isAuthenticated = Boolean(user);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthenticated && user) {
    if (
      (pathname === "/admin" || pathname.startsWith("/admin/")) &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
    }
    if (
      (pathname === "/developer" || pathname.startsWith("/developer/")) &&
      user.role !== "DEVELOPER" &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
    }
    if (
      (pathname === "/tester" || pathname.startsWith("/tester/")) &&
      user.role !== "TESTER" &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
    }
  }

  if ((AUTH_ROUTES.includes(pathname) || pathname === "/") && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
