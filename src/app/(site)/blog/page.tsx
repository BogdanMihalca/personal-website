import type { Metadata } from "next";
import {
  NoteIndex,
  readFilter,
  type SearchParams,
} from "@/components/site/note-index";
import { PageHeader } from "@/components/site/page-header";
import { Breadcrumbs, fixedPageMetadata } from "@/lib/seo";

interface BlogPageProps {
  searchParams: SearchParams;
}

export async function generateMetadata({
  searchParams,
}: BlogPageProps): Promise<Metadata> {
  const { query, categories, tags, page } = await readFilter(searchParams);
  const metadata = fixedPageMetadata("/blog");
  // Search and filter results are not pages of their own
  if (query || categories.length || tags.length) {
    return { ...metadata, robots: { index: false, follow: true } };
  }
  if (page > 1) {
    metadata.title = `Notes, page ${page}`;
    metadata.alternates = {
      ...metadata.alternates,
      canonical: `/blog?page=${page}`,
    };
  }
  return metadata;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  return (
    <>
      <Breadcrumbs trail={[["Notes", "/blog"]]} />
      <PageHeader
        label="CH-03 · Notes"
        title="Notes"
        intro="Software, AI and security, as they look from here."
      />
      <NoteIndex path="/blog" filter={await readFilter(searchParams)} />
    </>
  );
}
