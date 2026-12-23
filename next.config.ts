import type { NextConfig } from "next";
import { googleCountryHosts } from "./src/lib/google-hosts";
import { imageHosts } from "./src/lib/image-hosts";

/** Files in public/ have no hash in their names, so they may change in place */
const publicCache = "public, max-age=86400, stale-while-revalidate=604800";

const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com https://static.cloudflareinsights.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://res.cloudinary.com https://widgets.astronomyapi.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://lh3.googleusercontent.com https://avatars.githubusercontent.com ${googleCountryHosts.join(" ")}`,
  "font-src 'self'",
  "connect-src 'self' https://api.cloudinary.com https://challenges.cloudflare.com https://cloudflareinsights.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://www.google.com",
  "frame-src https://challenges.cloudflare.com https://td.doubleclick.net https://www.googletagmanager.com",
  "worker-src 'self' blob:",
  "form-action 'self' https://accounts.google.com https://github.com mailto:",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // No need to tell everyone what the site runs on
  poweredByHeader: false,
  images: {
    remotePatterns: imageHosts.map((hostname) => ({ hostname })),
    formats: ["image/avif", "image/webp"],
    // Cloudinary addresses carry a version, so a picture never changes in place
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async redirects() {
    return [
      { source: "/notes", destination: "/blog", permanent: true },
      { source: "/notes/:slug", destination: "/blog/:slug", permanent: true },
      { source: "/projects", destination: "/work", permanent: true },
      { source: "/rss.xml", destination: "/blog/rss.xml", permanent: true },
      { source: "/feed.xml", destination: "/blog/rss.xml", permanent: true },
      { source: "/blog/category", destination: "/blog", permanent: true },
      { source: "/resume", destination: "/cv.pdf", permanent: true },
    ];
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
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Nothing here uses them
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          // Browsers ignore it over plain http, so local work is unaffected
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      ...["/hero/:path*", "/photos/:path*", "/images/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: publicCache }],
      })),
    ];
  },
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
