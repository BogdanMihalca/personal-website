import type { MetadataRoute } from "next";
import { siteUrl } from "@/site.config";

// Every crawler is welcome, AI crawlers included.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/og"],
      disallow: ["/api/", "/blog/dashboard/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
