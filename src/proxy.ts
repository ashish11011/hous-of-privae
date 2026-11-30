import { clerkMiddleware } from "@clerk/nextjs/server";
import { getClerkStoreSession } from "@/lib/auth/clerk-account";
import { requireClerkKeys } from "@/lib/auth/provider-config";
import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { isAdminEmail } from "@/lib/auth/adminEmails";

function protectAdmin(request: NextRequest, token: { id?: unknown; email?: unknown } | null) {
  const { pathname, search } = request.nextUrl;

  if (!token?.id || !isAdminEmail(token.email)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ message: "Admin sign-in is required." }, { status: 403 });
    }
    if (!token) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

const isAdminRoute = (pathname: string) => /^\/(?:api\/)?admin(?:\/|$)/.test(pathname);

const clerkProxy = clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl;
  if (isAdminRoute(pathname)) {
    const { userId } = await auth();
    const session = userId ? await getClerkStoreSession(userId) : null;
    return protectAdmin(request, session && { id: session.id, email: session.adminEmail });
  }

  return NextResponse.next();
});

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  requireClerkKeys();
  return clerkProxy(request, event);
}

export const config = {
  matcher: [
    // Missing assets render the root layout too, where StoreAuthProvider calls
    // auth(). Keep Clerk context on those requests as well as regular pages.
    "/((?!_next/).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
