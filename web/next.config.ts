import type { NextConfig } from "next";

/**
 * Where the app (repo root, Cloud Run service `mrchikoo`) is reachable.
 * Set at BUILD time (Docker ARG APP_ORIGIN / Cloud Build substitution _APP_ORIGIN),
 * best to the app service's own https://mrchikoo-….run.app URL.
 */
const APP_ORIGIN = (process.env.APP_ORIGIN || "https://learn.mrchikoo.com").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "standalone",
  experimental: {
    // App API calls (AI features) can take longer than the 30s default.
    proxyTimeout: 120_000,
  },
  async redirects() {
    return [
      // www.mrchikoo.com -> mrchikoo.com (one canonical host).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.mrchikoo.com" }],
        destination: "https://mrchikoo.com/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // Anything this site doesn't have itself (signup, login, onboarding, /test,
      // /app, /verify/<id>, /api/*, payments, the app's JS/CSS/images) is served by
      // the app behind the scenes. The browser stays on mrchikoo.com, so logins,
      // Supabase and Razorpay all keep using mrchikoo.com.
      // `fallback` runs only after every page and public file of this site is checked,
      // so marketing pages and the blog always win.
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          source: "/:path*",
          destination: `${APP_ORIGIN}/:path*`,
        },
      ],
    };
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
    ],
  },
};

export default nextConfig;
