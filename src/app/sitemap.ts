import type { MetadataRoute } from "next";
import { pages } from "@/content/pages";
import { work } from "@/content/work";
import { getNoteCategories, publishedPostWhere } from "@/lib/data/notes";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/site.config";

// The build runs where the database can't be reached, so this waits for a visit
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([
    prisma.post.findMany({
      where: publishedPostWhere,
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
    }),
    getNoteCategories(),
  ]);

  return [
    { url: siteUrl, priority: 1 },
    ...Object.keys(pages).map((path) => ({
      url: siteUrl + path,
      priority: path.startsWith("/legal") ? 0.3 : 0.9,
    })),
    ...work
      .filter((item) => item.problem) // placeholders are not indexed
      .map((item) => ({ url: `${siteUrl}/work/${item.slug}`, priority: 0.9 })),
    ...categories.map(({ slug }) => ({
      url: `${siteUrl}/blog/category/${slug}`,
      priority: 0.5,
    })),
    ...posts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      priority: 0.8,
    })),
  ];
}
