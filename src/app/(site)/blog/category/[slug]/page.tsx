import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  NoteIndex,
  readFilter,
  type SearchParams,
} from "@/components/site/note-index";
import { PageHeader } from "@/components/site/page-header";
import { CategoryArt } from "@/components/site/spot-art";
import { getCategory } from "@/lib/data/notes";
import { Breadcrumbs, pageMetadata } from "@/lib/seo";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: SearchParams;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return {};
  const { query, tags, length, page } = await readFilter(searchParams);
  const path = `/blog/category/${category.slug}`;
  const metadata = pageMetadata({
    path,
    title: `${category.name} notes`,
    description: category.description || `Notes about ${category.name}.`,
  });
  if (query || tags.length || length) {
    return { ...metadata, robots: { index: false, follow: true } };
  }
  if (page > 1) {
    metadata.alternates = {
      ...metadata.alternates,
      canonical: `${path}?page=${page}`,
    };
  }
  return metadata;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();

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
