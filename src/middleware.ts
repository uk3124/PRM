import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-edge";

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const user = req.auth?.user;
    const userRole = user ? (user as any).role : undefined;

    const isPublicRoute = nextUrl.pathname === "/" || nextUrl.pathname === "/login";
    const isAuthRoute = nextUrl.pathname.startsWith("/api/auth");
    const isAdminRoute = nextUrl.pathname.startsWith("/admin");
    const isPartnerRoute = nextUrl.pathname.startsWith("/partner");

    if (isAuthRoute) {
        return null; // Let NextAuth handle its own routes
    }

    if (!isLoggedIn && !isPublicRoute) {
        // Redirect unauthenticated users to login
        return NextResponse.redirect(new URL("/login", nextUrl));
    }

    if (isLoggedIn) {
        // Protect Admin Routes
        if (isAdminRoute && userRole !== "DEV_ADMIN" && userRole !== "BUSINESS_ADMIN") {
            return NextResponse.redirect(new URL("/partner/dashboard", nextUrl));
        }

        // Protect Partner Routes (optional logic if admins shouldn't see partner view contextually, but usually they can)
        // For now, strict RBAC:
        if (isPartnerRoute && userRole === "PARTNER_USER") {
            // Allow
        }

        // Redirect from Login page if already logged in
        if (nextUrl.pathname === "/login") {
            if (userRole === "PARTNER_USER") {
                return NextResponse.redirect(new URL("/partner/dashboard", nextUrl));
            } else {
                return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
            }
        }
    }

    return null;
});

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
