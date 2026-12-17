import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/jwt";

export async function proxy(req: NextRequest) {
  const userId = (await verifyToken(req.cookies.get(COOKIE_NAME)?.value))?.userId; // a versão da sessão é conferida em getCurrentUser (o proxy não acessa o banco)
  const { pathname } = req.nextUrl;
  const isAuthPage = pathname === "/login" || pathname === "/register";

  const isPublicPage = pathname === "/forgot-password" || pathname === "/reset-password" || pathname === "/confirm-email";

  if (!userId && !isAuthPage && !isPublicPage) return NextResponse.redirect(new URL("/login", req.url));
  if (userId && isAuthPage) return NextResponse.redirect(new URL("/groups", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/groups/:path*", "/wishlist/:path*", "/profile/:path*", "/help/:path*", "/login", "/register", "/forgot-password", "/reset-password", "/confirm-email"] };
