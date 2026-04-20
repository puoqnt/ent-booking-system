import { ROUTES } from "@/routes/nav.routes";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROUTE_USER = "/user";

function decodeJwt(token: string) {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error(error);
    return null;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;
  const path = request.nextUrl.pathname;

  const isAuthRoute =
    path.startsWith(ROUTES.LOGIN) || path.startsWith(ROUTES.REGISTER);
  const isUserRoute = path.startsWith(ROUTE_USER);
  const isAdminRoute = path.startsWith(ROUTES.ADMIN);

  // 1. Chưa đăng nhập
  if (!token) {
    if (isUserRoute || isAdminRoute) {
      // Cố tình vào trang bảo mật -> đuổi về login
      return NextResponse.redirect(new URL(ROUTES.LOGIN, request.url));
    }
    return NextResponse.next();
  }

  // 2. Đã đăng nhập
  const payload = decodeJwt(token);
  const role = payload?.role?.toLowerCase();

  // Ngăn user đã đăng nhập vào lại Login/Register
  if (isAuthRoute) {
    if (role === "admin")
      return NextResponse.redirect(new URL(ROUTES.ADMIN, request.url));
    if (role === "patient")
      return NextResponse.redirect(new URL(ROUTES.PROFILE, request.url));
    return NextResponse.redirect(new URL(ROUTES.HOME, request.url));
  }

  // Phân quyền truy cập
  if (isAdminRoute && role !== "admin") {
    return NextResponse.redirect(new URL(ROUTES.HOME, request.url));
  }

  if (isUserRoute && role !== "patient") {
    return NextResponse.redirect(new URL(ROUTES.HOME, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|images|favicon.ico).*)"],
};
