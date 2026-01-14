import jwt, { JwtPayload } from "jsonwebtoken";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { deleteCookie, getCookie } from "./lib/handleToken";
import { Role } from "./types/user";

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const accessToken = (await getCookie("accessToken")) || null;
    let userRole: Role | null = null;

    // ─────────────────────────────────────────────
    // Decode & verify token
    // ─────────────────────────────────────────────
    if (accessToken) {
        try {
            const decoded = jwt.verify(
                accessToken,
                process.env.ACCESS_TOKEN_SECRET as string
            ) as JwtPayload;

            userRole = decoded.role as Role;
        } catch (error: any) {
            console.error("[AUTH] Invalid token:", error?.message || error);

            // Avoid redirect loop if env is broken
            if (!process.env.ACCESS_TOKEN_SECRET) {
                console.warn("[AUTH] ACCESS_TOKEN_SECRET missing. Skipping auth guard.");
                return NextResponse.next();
            }

            await deleteCookie("accessToken");
            return NextResponse.redirect(new URL("/login", request.url));
        }
    }

    // ─────────────────────────────────────────────
    // Route classification
    // ─────────────────────────────────────────────
    const publicRoutes = ["/login", "/register"];
    const isPublicRoute = publicRoutes.some(route =>
        pathname.startsWith(route)
    );

    const isAdminRoute = pathname.startsWith("/dashboard");
    const isUserRoute = pathname.startsWith("/user") || pathname.startsWith("/library");

    // ─────────────────────────────────────────────
    // Root route "/" → always redirect
    // ─────────────────────────────────────────────
    if (pathname === "/") {
        if (!accessToken) {
            return NextResponse.redirect(new URL("/login", request.url));
        }

        return userRole === Role.ADMIN
            ? NextResponse.redirect(new URL("/dashboard", request.url))
            : NextResponse.redirect(new URL("/library", request.url));
    }

    // ─────────────────────────────────────────────
    // Public routes
    // ─────────────────────────────────────────────
    if (isPublicRoute && accessToken) {
        return userRole === Role.ADMIN
            ? NextResponse.redirect(new URL("/dashboard", request.url))
            : NextResponse.redirect(new URL("/library", request.url));
    }

    // ─────────────────────────────────────────────
    // Protected routes (not logged in)
    // ─────────────────────────────────────────────
    if (!isPublicRoute && !accessToken) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // ─────────────────────────────────────────────
    // Role-based access control
    // ─────────────────────────────────────────────
    if (accessToken) {
        // User trying to access admin
        if (isAdminRoute && userRole !== Role.ADMIN) {
            return NextResponse.redirect(new URL("/library", request.url));
        }

        // Admin trying to access user pages
        if (isUserRoute && userRole === Role.ADMIN) {
            return NextResponse.redirect(new URL("/dashboard", request.url));
        }
    }

    // ─────────────────────────────────────────────
    // Allow request
    // ─────────────────────────────────────────────
    return NextResponse.next();
}

// Exclude API & static files
export const config = {
    matcher: [
        "/((?!api|_next|_static|favicon.ico|robots.txt|sitemap.xml).*)",
    ],
};
