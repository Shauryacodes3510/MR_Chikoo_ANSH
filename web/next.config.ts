import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      // www.mrchikoo.com -> mrchikoo.com (one canonical host).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.mrchikoo.com" }],
        destination: "https://mrchikoo.com/:path*",
        permanent: true,
      },
      // Certificate QR codes / share links point at mrchikoo.com/verify/<code>
      // (src/lib/certificate.ts in the app), but verification lives in the app.
      {
        source: "/verify/:code",
        destination: "https://learn.mrchikoo.com/verify/:code",
        permanent: true,
      },
      // People type these on the main domain; the app owns them.
      { source: "/signup", destination: "https://learn.mrchikoo.com/signup", permanent: true },
      { source: "/login", destination: "https://learn.mrchikoo.com/login", permanent: true },
    ];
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
