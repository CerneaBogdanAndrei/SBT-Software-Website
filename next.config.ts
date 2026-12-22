import type { NextConfig } from "next";
import {
  adminHeaders,
  sharedImageHeaders,
  staticSecurityHeaders,
} from "./src/lib/security/headers";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  env: { SITE_FIXTURES: process.env.SITE_FIXTURES ?? "" },
  trailingSlash: false,
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  async headers() {
    return [
      { source: "/:path*", headers: staticSecurityHeaders },
      { source: "/og/:path*", headers: sharedImageHeaders },
      { source: "/admin", headers: adminHeaders },
      { source: "/api/admin/:path*", headers: adminHeaders },
    ];
  },
  async redirects() {
    return [];
  },
};

export default nextConfig;
