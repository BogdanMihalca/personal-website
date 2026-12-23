import "server-only";

import { cache } from "react";
import { revalidatePath } from "next/cache";
import { PostStatus, type Prisma } from "@prisma/client";
import { opening } from "@/lib/content-renderer";
import { isPicture } from "@/lib/picture";
import { prisma } from "@/lib/prisma";
import { leadNote } from "@/site.config";

/** Canonical filter for publicly visible notes across site, feeds, and stats. */
export const publishedPostWhere = {
  published: true,
  status: PostStatus.PUBLISHED,
} satisfies Prisma.PostWhereInput;

export interface Note {
  slug: string;
  title: string;
  category: string | null;
  date: Date;
  readingTime: number | null;
  /** The picture that comes with the note, if there is one */
  image: string | null;
}

const NOTES_PER_PAGE = 20;

const noteFields = {
  slug: true,
  title: true,
  publishedAt: true,
  createdAt: true,
  readingTime: true,
  mainImage: true,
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
  image: isPicture(post.mainImage) ? post.mainImage.trim() : null,
});

const withStandfirst = {
  ...noteFields,
  shortDesc: true,
  seo: { select: { metaDesc: true } },
} satisfies Prisma.PostSelect;

export type StartNote = Note & { standfirst: string | null };

/**
 * A note with a line or two about it: the one written for it, else the one for
 * search engines, else the start of its first paragraph.
 */
async function introduce(
  post: Prisma.PostGetPayload<{ select: typeof withStandfirst }>
): Promise<StartNote> {
  let standfirst = post.shortDesc?.trim() || post.seo?.metaDesc?.trim() || null;
  if (!standfirst) {
    const row = await prisma.post.findUnique({
      where: { slug: post.slug },
      select: { content: true },
    });
    standfirst = opening(row?.content);
  }
  return { ...toNote(post), standfirst };
}

export interface HomeNotes {
  lead: StartNote | null;
  notes: Note[];
  total: number;
}

const ROWS_ON_HOME = 4;

/**
 * Notes chosen by hand: the lead note from the site config and the newest posts
 * with the featured flag. Without that lead, the newest featured post leads.
 */
export async function getHomeNotes(): Promise<HomeNotes> {
  const select = withStandfirst;
  const [chosen, featured, total] = await Promise.all([
    prisma.post.findUnique({
      where: { slug: leadNote, ...publishedPostWhere },
      select,
    }),
    prisma.post.findMany({
      where: { ...publishedPostWhere, featured: true },
      orderBy: newestFirst,
      take: ROWS_ON_HOME + 1,
      select,
    }),
    prisma.post.count({ where: publishedPostWhere }),
  ]);
  const lead = chosen ?? featured.at(0);
  return {
    lead: lead ? await introduce(lead) : null,
    notes: featured
      .filter(({ slug }) => slug !== lead?.slug)
      .slice(0, ROWS_ON_HOME)
      .map(toNote),
    total,
  };
}

/** How many notes are published */
export const getNoteCount = () =>
  prisma.post.count({ where: publishedPostWhere });

/**
 * Up to three notes to start with, picked by hand: the lead note from the site
 * config first, then the newest with the featured flag.
 */
export async function getStartHere(): Promise<StartNote[]> {
  const select = withStandfirst;
  const [chosen, featured] = await Promise.all([
    prisma.post.findUnique({
      where: { slug: leadNote, ...publishedPostWhere },
      select,
    }),
    prisma.post.findMany({
      where: { ...publishedPostWhere, featured: true },
      orderBy: newestFirst,
      take: 3,
      select,
    }),
  ]);
  const rest = featured.filter(({ slug }) => slug !== chosen?.slug);
  return Promise.all(
    [...(chosen ? [chosen] : []), ...rest].slice(0, 3).map(introduce)
  );
}

/** Reading times to pick from, in minutes; both ends count */
export const lengths = {
  short: { gte: 1, lte: 5 },
  long: { gte: 10 },
};
export type NoteLength = keyof typeof lengths;

export interface NoteFilter {
  length?: NoteLength;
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
  length,
  page = 1,
}: NoteFilter) {
  const where: Prisma.PostWhereInput = {
    ...publishedPostWhere,
    ...(query && {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { shortDesc: { contains: query, mode: "insensitive" } },
      ],
    }),
    ...(categories?.length && { category: { slug: { in: categories } } }),
    ...(length && { readingTime: lengths[length] }),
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

/** The address of any published note */
export async function getAnyNote() {
  const where = publishedPostWhere;
  const count = await prisma.post.count({ where });
  const note = await prisma.post.findFirst({
    where,
    orderBy: { id: "asc" },
    skip: Math.floor(Math.random() * count),
    select: { slug: true },
  });
  return note?.slug;
}

/** Categories that have published posts, the fullest first. */
export async function getNoteCategories() {
  const categories = await prisma.category.findMany({
    where: { posts: { some: publishedPostWhere } },
    select: {
      name: true,
      slug: true,
      _count: { select: { posts: { where: publishedPostWhere } } },
    },
  });
  return categories
    .map(({ name, slug, _count }) => ({ name, slug, count: _count.posts }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** One published note. Cached per request: page, metadata and share image use it. */
export const getNote = cache(async (slug: string) =>
  prisma.post.findUnique({
    where: { slug, ...publishedPostWhere },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDesc: true,
      content: true,
      readingTime: true,
      mainImage: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      category: { select: { name: true, slug: true } },
      tags: { select: { tag: { select: { name: true, slug: true } } } },
      seo: true,
      // More than none: the blog workflow drafted it
      _count: { select: { runs: true } },
    },
  })
);

export const getCategory = cache(async (slug: string) =>
  prisma.category.findUnique({
    where: { slug },
    select: { name: true, slug: true, description: true },
  })
);

export interface NoteTitle {
  slug: string;
  title: string;
  category: string | null;
}

/** Every published note, newest first, for the command palette. */
export async function getNoteTitles(): Promise<NoteTitle[]> {
  const posts = await prisma.post.findMany({
    where: publishedPostWhere,
    orderBy: newestFirst,
    select: noteFields,
  });
  return posts.map(toNote).map(({ slug, title, category }) => ({
    slug,
    title,
    category,
  }));
}

/** The note to read after this one: the next older one, or else the newest. */
export async function getNextNote(slug: string, date: Date) {
  const others = { ...publishedPostWhere, slug: { not: slug } };
  const next =
    (await prisma.post.findFirst({
      where: { ...others, publishedAt: { lt: date } },
      orderBy: newestFirst,
      select: noteFields,
    })) ??
    (await prisma.post.findFirst({
      where: others,
      orderBy: newestFirst,
      select: noteFields,
    }));
  return next && toNote(next);
}

/** Two more on the same subject: shared tags first, then the same category. */
export async function getRelatedNotes(
  note: {
    slug: string;
    category: { slug: string } | null;
    tags: { tag: { slug: string } }[];
  },
  except?: string
): Promise<Note[]> {
  const tags = note.tags.map(({ tag }) => tag.slug);
  const base = {
    ...publishedPostWhere,
    slug: { notIn: [note.slug, ...(except ? [except] : [])] },
  } satisfies Prisma.PostWhereInput;
  const find = (where: Prisma.PostWhereInput) =>
    prisma.post.findMany({
      where: { ...base, ...where },
      orderBy: newestFirst,
      take: 2,
      select: noteFields,
    });
  const [byTag, byCategory] = await Promise.all([
    tags.length
      ? find({ tags: { some: { tag: { slug: { in: tags } } } } })
      : [],
    note.category ? find({ category: { slug: note.category.slug } }) : [],
  ]);
  const seen = new Set(byTag.map(({ slug }) => slug));
  return [...byTag, ...byCategory.filter(({ slug }) => !seen.has(slug))]
    .slice(0, 2)
    .map(toNote);
}

/** Posts for the feed, newest first. */
export const getFeedNotes = () =>
  prisma.post.findMany({
    where: publishedPostWhere,
    orderBy: newestFirst,
    take: 30,
    select: {
      ...noteFields,
      shortDesc: true,
      seo: { select: { metaDesc: true } },
    },
  });

/** Under every note that came out of the blog workflow. */
export const disclosure =
  "Researched and drafted with my own pipeline; facts checked, opinions kept, and edited by me.";

/** After a like, share or comment: only that note's own page changes. */
export const refreshNote = (slug: string) => revalidatePath(`/blog/${slug}`);

/** Call after any change to a post, so cached pages do not wait for the hour. */
export function refreshNotes(...slugs: (string | undefined)[]) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/(site)/blog/category/[slug]", "page");
  // Every note, because each one links to the next
  revalidatePath("/(site)/blog/[slug]", "page");
  for (const slug of new Set(slugs)) {
    if (!slug) continue;
    revalidatePath(`/og/blog/${slug}`);
    revalidatePath(`/md/${slug}`);
  }
}
