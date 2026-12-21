import type { NextConfig } from "next";
import { imageHosts } from "./src/lib/image-hosts";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: imageHosts.map((hostname) => ({ hostname })),
    formats: ["image/avif", "image/webp"],
    // Cloudinary addresses carry a version, so a picture never changes in place
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async rewrites() {
    // Until the new CV arrives, /cv.pdf serves the current one
    return [
      { source: "/cv.pdf", destination: "/resume.pdf" },
      { source: "/blog/:slug([^/.]+).md", destination: "/md/:slug" },
    ];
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
