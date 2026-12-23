import type { Metadata } from "next";
import {
  NoteIndex,
  readFilter,
  type SearchParams,
} from "@/components/site/note-index";
import { FrameKeeper } from "@/components/site/frame/keeper";
import { PageHeader } from "@/components/site/page-header";
import { ScrollSatellite } from "@/components/site/scroll-satellite";
import { StartHere } from "@/components/site/start-here";
import { getNoteCount, getStartHere } from "@/lib/data/notes";
import { Breadcrumbs, fixedPageMetadata } from "@/lib/seo";

interface BlogPageProps {
  searchParams: SearchParams;
}

export async function generateMetadata({
  searchParams,
}: BlogPageProps): Promise<Metadata> {
  const { query, categories, tags, length, page } =
    await readFilter(searchParams);
  const metadata = fixedPageMetadata("/blog");
  const total = await getNoteCount();
  const pageCount = Math.max(1, Math.ceil(total / 20));
  // Search, filters and out-of-range pages stay out of the index
  if (query || categories.length || tags.length || length || page > pageCount) {
    return { ...metadata, robots: { index: false, follow: true } };
  }
  if (page > 1) {
    const title = `Notes, page ${page}`;
    const canonical = `/blog?page=${page}`;
    metadata.title = title;
    metadata.alternates = { ...metadata.alternates, canonical };
    metadata.openGraph = { ...metadata.openGraph, title, url: canonical };
  }
  return metadata;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const filter = await readFilter(searchParams);
  // Only the first, unfiltered page starts with the newest notes as cards
  const front =
    filter.page === 1 &&
    !filter.query &&
    !filter.categories.length &&
    !filter.length &&
    !filter.tags.length;
  const [count, start] = await Promise.all([
    getNoteCount(),
    front ? getStartHere() : [],
  ]);
  return (
    <>
      <Breadcrumbs trail={[["Notes", "/blog"]]} />
      <PageHeader
        tone="notes"
        title="Notes"
        model="mast"
        intro={`Code, coffee, places and passing thoughts. ${count} notes so far.`}
      />
      {start.length > 0 && <StartHere notes={start} />}
      <ScrollSatellite />
      <FrameKeeper />
      <NoteIndex path="/blog" filter={filter} />
    </>
  );
}
