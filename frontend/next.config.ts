import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:4000";

// Security headers for every page. Framing is limited to our own origin, so
// other sites can't embed the site (clickjacking) while the admin's live
// preview, which frames the site from the same origin, keeps working.
export const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // AI Agent links to posts as /blog/index.html?slug=… (its static-page format).
  async redirects() {
    return [
      { source: "/blog/index.html", has: [{ type: "query", key: "slug", value: "(?<slug>[A-Za-z0-9-]+)" }], destination: "/blog/:slug", permanent: true },
      { source: "/blog/index.html", destination: "/blog", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // Local dev: browser requests to /api and /uploads are proxied to the Node.js
  // backend so the admin session cookie stays same-origin. On Vercel the
  // top-level vercel.json routes /api to the backend service instead.
  async rewrites() {
    if (process.env.VERCEL) return [];
    return [
      { source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` },
      { source: "/uploads/:path*", destination: `${BACKEND_URL}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
