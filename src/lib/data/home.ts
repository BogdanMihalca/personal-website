import "server-only";

import { prisma } from "@/lib/prisma";

export interface HomeNote {
  slug: string;
  title: string;
  category: string | null;
  date: Date;
  readingTime: number | null;
}

/** The four newest featured posts, plus how many posts are published. */
export async function getHomeNotes(): Promise<{
  notes: HomeNote[];
  total: number;
}> {
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { published: true, featured: true },
      orderBy: { publishedAt: { sort: "desc", nulls: "last" } },
      take: 4,
      select: {
        slug: true,
        title: true,
        publishedAt: true,
        createdAt: true,
        readingTime: true,
        category: { select: { name: true } },
      },
    }),
    prisma.post.count({ where: { published: true } }),
  ]);

  return {
    total,
    notes: posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      category: post.category?.name ?? null,
      date: post.publishedAt ?? post.createdAt,
      readingTime: post.readingTime,
    })),
  };
}
