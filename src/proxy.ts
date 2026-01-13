import jwt, { JwtPayload } from 'jsonwebtoken';
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { deleteCookie, getCookie } from "./lib/handleToken";
import { Role } from "./types/user";

export async function proxy(request: NextRequest) {

    const { pathname } = request.nextUrl;
    const accessToken = await getCookie("accessToken") || null;


    let userRole: Role | null = null;

    if (accessToken) {
        try {
            const verifiedToken = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET as string) as JwtPayload;
            // console.log("verify token proxy", verifiedToken)
            userRole = verifiedToken.role;

        } catch (error: any) {
            console.error("[AUTH] token verification failed:", error?.message || error);

            if (!process.env.ACCESS_TOKEN_SECRET) {
                console.warn("[AUTH] ACCESS_TOKEN_SECRET is not set; allowing request to proceed to avoid redirect loop.");
                return NextResponse.next();
            }

            await deleteCookie("accessToken");
            return NextResponse.redirect(new URL("/login", request.url));
        }
    }



    // 1️⃣ Public routes
    const publicRoutes = ["/login", "/register"];
    const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

    // 2️⃣ Protected routes
    const isAdminRoute = pathname.startsWith("/admin");
    const isUserRoute = pathname.startsWith("/user") || pathname === "/";

    // 🔹 Logged-in users trying to access login/register → redirect to default
    if (isPublicRoute && accessToken) {
        if (userRole === Role.ADMIN) return NextResponse.redirect(new URL("/admin/dashboard", request.url));
        return NextResponse.redirect(new URL("/user/library", request.url));
    }

    // 🔹 Accessing protected route without auth → redirect to login
    if (!isPublicRoute && !accessToken) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // 🔹 Role-based access control
    if (accessToken) {
        if (isAdminRoute && userRole !== Role.ADMIN) {
            // Normal user trying to access admin
            return NextResponse.redirect(new URL("/user/library", request.url));
        }

        if (isUserRoute && userRole === Role.ADMIN) {
            // Admin trying to access user route
            return NextResponse.redirect(new URL("/admin/dashboard", request.url));
        }
    }

    // 🔹 All other cases → continue
    return NextResponse.next();
}

// Match all frontend routes except API, Next.js internals, and static files
export const config = {
    matcher: [
        "/((?!api|_next|_static|favicon.ico|sitemap.xml|robots.txt).*)",
    ],
};
