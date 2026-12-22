import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  NoteIndex,
  readFilter,
  type SearchParams,
} from "@/components/site/note-index";
import { PageHeader } from "@/components/site/page-header";
import { CategoryArt } from "@/components/site/spot-art";
import { getCategory, getNoteCategories, getNotes } from "@/lib/data/notes";
import { Breadcrumbs, pageMetadata } from "@/lib/seo";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: SearchParams;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const slug = (await params).slug;
  const [category, categories] = await Promise.all([
    getCategory(slug),
    getNoteCategories(),
  ]);
  const live = categories.find((c) => c.slug === slug);
  if (!category || !live) return {};
  const { query, tags, length, page } = await readFilter(searchParams);
  const path = `/blog/category/${category.slug}`;
  const pageCount = Math.max(1, Math.ceil(live.count / 20));
  const clamped = Math.min(page, pageCount);
  const title =
    clamped > 1 ? `${category.name} notes, page ${clamped}` : `${category.name} notes`;
  const canonical = clamped > 1 ? `${path}?page=${clamped}` : path;
  const metadata = pageMetadata({
    path,
    title,
    description: category.description || `Notes about ${category.name}.`,
  });
  if (query || tags.length || length || page > pageCount) {
    return { ...metadata, robots: { index: false, follow: true } };
  }
  metadata.alternates = { ...metadata.alternates, canonical };
  metadata.openGraph = { ...metadata.openGraph, title, url: canonical };
  return metadata;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const slug = (await params).slug;
  const [category, probe] = await Promise.all([
    getCategory(slug),
    getNotes({ categories: [slug], page: 1 }),
  ]);
  if (!category || probe.total === 0) notFound();

  const path = `/blog/category/${category.slug}`;
  const { query, tags, length, page } = await readFilter(searchParams);

  return (
    <>
      <Breadcrumbs
        trail={[
          ["Notes", "/blog"],
          [category.name, path],
        ]}
      />
      <PageHeader
        tone="notes"
        art={
          <CategoryArt
            category={category.name}
            size={96}
            className="max-lg:size-18"
          />
        }
        title={category.name}
        intro={category.description ?? undefined}
      />
      <NoteIndex
        path={path}
        activeCategory={category.slug}
        filter={{ query, tags, page, length }}
      />
    </>
  );
}
