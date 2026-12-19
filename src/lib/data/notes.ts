import "server-only";

import { cache } from "react";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface Note {
  slug: string;
  title: string;
  category: string | null;
  date: Date;
  readingTime: number | null;
}

const NOTES_PER_PAGE = 20;

const noteFields = {
  slug: true,
  title: true,
  publishedAt: true,
  createdAt: true,
  readingTime: true,
  category: { select: { name: true } },
} satisfies Prisma.PostSelect;

const newestFirst = [
  { publishedAt: { sort: "desc", nulls: "last" } },
  { id: "desc" },
] satisfies Prisma.PostOrderByWithRelationInput[];

type NoteRow = Prisma.PostGetPayload<{ select: typeof noteFields }>;

const toNote = (post: NoteRow): Note => ({
  slug: post.slug,
  title: post.title,
  category: post.category?.name ?? null,
  date: post.publishedAt ?? post.createdAt,
  readingTime: post.readingTime,
});

/** The four newest featured posts, plus how many posts are published. */
export async function getHomeNotes() {
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { published: true, featured: true },
      orderBy: newestFirst,
      take: 4,
      select: noteFields,
    }),
    prisma.post.count({ where: { published: true } }),
  ]);
  return { notes: posts.map(toNote), total };
}

export interface NoteFilter {
  query?: string;
  categories?: string[];
  tags?: string[];
  page?: number;
}

/** One page of published notes. A page past the end gives the last page. */
export async function getNotes({
  query,
  categories,
  tags,
  page = 1,
}: NoteFilter) {
  const where: Prisma.PostWhereInput = {
    published: true,
    ...(query && {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { shortDesc: { contains: query, mode: "insensitive" } },
      ],
    }),
    ...(categories?.length && { category: { slug: { in: categories } } }),
    ...(tags?.length && { tags: { some: { tag: { slug: { in: tags } } } } }),
  };

  const total = await prisma.post.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / NOTES_PER_PAGE));
  const current = Math.min(Math.max(1, page), pageCount);
  const posts = await prisma.post.findMany({
    where,
    orderBy: newestFirst,
    skip: (current - 1) * NOTES_PER_PAGE,
    take: NOTES_PER_PAGE,
    select: noteFields,
  });
  return { notes: posts.map(toNote), total, pageCount, page: current };
}

/** Categories that have published posts, the fullest first. */
export async function getNoteCategories() {
  const categories = await prisma.category.findMany({
    where: { posts: { some: { published: true } } },
    select: {
      name: true,
      slug: true,
      _count: { select: { posts: { where: { published: true } } } },
    },
  });
  return categories
    .map(({ name, slug, _count }) => ({ name, slug, count: _count.posts }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** One published note. Cached per request: page, metadata and share image use it. */
export const getNote = cache(async (slug: string) =>
  prisma.post.findUnique({
    where: { slug, published: true },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDesc: true,
      content: true,
      readingTime: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      category: { select: { name: true, slug: true } },
      tags: { select: { tag: { select: { name: true, slug: true } } } },
      seo: true,
    },
  })
);

export const getCategory = cache(async (slug: string) =>
  prisma.category.findUnique({
    where: { slug },
    select: { name: true, slug: true, description: true },
  })
);

/** Posts for the feed, newest first. */
export const getFeedNotes = () =>
  prisma.post.findMany({
    where: { published: true },
    orderBy: newestFirst,
    take: 30,
    select: { ...noteFields, shortDesc: true },
  });

/** After a like, share or comment: only that note's own page changes. */
export const refreshNote = (slug: string) => revalidatePath(`/blog/${slug}`);

/** Call after any change to a post, so cached pages do not wait for the hour. */
export function refreshNotes(...slugs: (string | undefined)[]) {
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/blog/rss.xml");
  for (const slug of new Set(slugs)) {
    if (!slug) continue;
    revalidatePath(`/blog/${slug}`);
    revalidatePath(`/og/blog/${slug}`);
  }
}
