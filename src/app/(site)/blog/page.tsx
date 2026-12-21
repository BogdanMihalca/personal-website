import type { Metadata } from "next";
import {
  NoteIndex,
  readFilter,
  type SearchParams,
} from "@/components/site/note-index";
import { FrameKeeper } from "@/components/site/frame/keeper";
import { PageHeader } from "@/components/site/page-header";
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
  // Search and filter results are not pages of their own
  if (query || categories.length || tags.length || length) {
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
  const filter = await readFilter(searchParams);
  // Only the first, unfiltered page starts with the hand-picked notes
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
        intro={`Software, AI and security - ${count} transmissions so far.`}
      />
      {start.length > 0 && <StartHere notes={start} />}
      {/* Flies down the margin with the scroll, by CSS alone */}
      <svg className="scroll-plane" viewBox="0 0 48 48" aria-hidden="true">
        <path className="wing" d="M24 45 5 9l19 7Z" />
        <path className="wing far" d="M24 45 43 9l-19 7Z" />
        <path className="keel" d="M24 45 21 15.500l3 .5 3-.5Z" />
      </svg>
      <FrameKeeper />
      <NoteIndex path="/blog" filter={filter} />
    </>
  );
}
