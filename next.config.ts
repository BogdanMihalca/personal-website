import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        hostname: "widgets.astronomyapi.com",
      },
      {
        hostname: "via.placeholder.com",
      },
      {
        hostname: "picsum.photos",
      },
      {
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async rewrites() {
    // Until the new CV arrives, /cv.pdf serves the current one
    return [{ source: "/cv.pdf", destination: "/resume.pdf" }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
