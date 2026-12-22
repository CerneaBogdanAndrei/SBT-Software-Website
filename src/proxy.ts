import { NextResponse, type NextRequest } from "next/server";
import { buildContentSecurityPolicy, originOf } from "@/lib/security/csp";
import { scriptHashesFor } from "@/lib/security/csp-hashes";

export function proxy(request: NextRequest) {
  const production = process.env.SITE_ENV === "production";
  const isAdmin = /^\/admin(\/|$)/.test(request.nextUrl.pathname);
  const response = NextResponse.next();
  response.headers.set(
    "Content-Security-Policy",
    buildContentSecurityPolicy({
      scriptHashes: scriptHashesFor(request.nextUrl.pathname),
      analyticsOrigin: originOf(process.env.NEXT_PUBLIC_UMAMI_SRC),
      development: process.env.NODE_ENV === "development",
      admin: isAdmin,
      upgradeInsecure: production,
    }),
  );
  if (production) {
    response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  }
  if (!production) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
