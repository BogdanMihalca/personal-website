import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/site/arrow";
import { CountView } from "@/components/site/count-view";
import { formatDate } from "@/lib/format-date";
import { Discussion } from "@/components/site/discussion";
import { CategoryDot, NoteMeta } from "@/components/site/note-rows";
import { PageHeader } from "@/components/site/page-header";
import { CategoryArt } from "@/components/site/spot-art";
import { ContentRenderer } from "@/lib/content-renderer";
import { getEngagement } from "@/lib/data/engagement";
import { getNextNote, getNote } from "@/lib/data/notes";
import {
  Breadcrumbs,
  JsonLd,
  pageMetadata,
  personRef,
  shareImage,
} from "@/lib/seo";
import { minViewsShown, person, siteUrl } from "@/site.config";
import { reading } from "./fonts";

interface NotePageProps {
  params: Promise<{ slug: string }>;
}

// Each note is rendered on its first visit, then cached for an hour. Publishing
// or editing in the dashboard refreshes it at once.
export const generateStaticParams = () => [];

export async function generateMetadata({
  params,
}: NotePageProps): Promise<Metadata> {
  const note = await getNote((await params).slug);
  if (!note) return {};

  const path = `/blog/${note.slug}`;
  const title = note.seo?.metaTitle || note.title;
  const description =
    note.seo?.metaDesc ||
    note.shortDesc ||
    `${note.title}, a note by ${person.name}.`;
  const metadata = pageMetadata({
    path,
    title,
    absoluteTitle: title.includes(person.name) ? title : undefined,
    description,
  });
  const share = {
    title: note.seo?.ogTitle || title,
    description: note.seo?.ogDesc || description,
    ...(note.seo?.ogImage && {
      images: [{ url: note.seo.ogImage, alt: title }],
    }),
  };

  return {
    ...metadata,
    keywords: note.seo?.keywords || note.tags.map(({ tag }) => tag.name),
    authors: [{ name: person.name, url: siteUrl }],
    alternates: {
      ...metadata.alternates,
      canonical: note.seo?.canonicalUrl || path,
    },
    openGraph: {
      ...metadata.openGraph,
      ...share,
      type: "article",
      publishedTime: (note.publishedAt ?? note.createdAt).toISOString(),
      modifiedTime: note.updatedAt.toISOString(),
      section: note.category?.name,
      tags: note.tags.map(({ tag }) => tag.name),
      authors: [person.name],
    },
    twitter: { ...metadata.twitter, ...share },
  };
}

export default async function NotePage({ params }: NotePageProps) {
  const note = await getNote((await params).slug);
  if (!note) notFound();

  const date = note.publishedAt ?? note.createdAt;
  const path = `/blog/${note.slug}`;
  const [engagement, next] = await Promise.all([
    getEngagement(note.id),
    getNextNote(note.slug, date),
  ]);

  return (
    <article>
      <div className="reading-thread" aria-hidden>
        <i />
        <b />
      </div>
      <Breadcrumbs
        trail={[
          ["Notes", "/blog"],
          ...(note.category
            ? [
                [
                  note.category.name,
                  `/blog/category/${note.category.slug}`,
                ] as [string, string],
              ]
            : []),
          [note.title, path],
        ]}
      />
      <JsonLd
        data={{
          "@type": "BlogPosting",
          headline: note.title,
          description: note.seo?.metaDesc || note.shortDesc || undefined,
          image: note.seo?.ogImage || siteUrl + shareImage(path),
          author: personRef,
          publisher: personRef,
          datePublished: date.toISOString(),
          dateModified: note.updatedAt.toISOString(),
          mainEntityOfPage: siteUrl + path,
          url: siteUrl + path,
          articleSection: note.category?.name,
          keywords: note.tags.map(({ tag }) => tag.name),
          timeRequired: note.readingTime ? `PT${note.readingTime}M` : undefined,
        }}
      />
      <PageHeader
        small
        art={
          <CategoryArt
            category={note.category?.name}
            size={112}
            className="max-lg:size-18"
          />
        }
        title={note.title}
        intro={note.shortDesc}
      >
        <p className="meta mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-muted">
          <time className="label" dateTime={date.toISOString()}>
            {formatDate(date)}
          </time>
          {note.category && (
            <Link
              href={`/blog/category/${note.category.slug}`}
              prefetch={false}
              className="underline-offset-4 hover:underline"
            >
              <CategoryDot category={note.category.name} />
              {note.category.name}
            </Link>
          )}
          {note.readingTime ? <span>{note.readingTime} min</span> : null}
          {engagement && engagement.views >= minViewsShown && (
            <span>{engagement.views.toLocaleString("en-GB")} views</span>
          )}
        </p>
      </PageHeader>

      <div className="wrap grid-12 py-9 md:py-14">
        <div className="col-span-8 col-start-4 text-[17px] leading-[1.65] md:text-[18px]">
          <div className={`reading-text ${reading.variable}`}>
            <ContentRenderer content={note.content} />
          </div>

          <footer className="mt-12 max-w-[68ch] pt-2">
            {note.tags.length > 0 && (
              <ul className="mb-6 flex flex-wrap gap-2" aria-label="Tags">
                {note.tags.map(({ tag }) => (
                  <li key={tag.slug}>
                    <Link
                      href={`/blog?tags=${encodeURIComponent(tag.slug)}`}
                      prefetch={false}
                      className="chip h-[30px]"
                    >
                      {tag.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/blog" prefetch={false} className="text-link">
              All notes
              <Arrow />
            </Link>
          </footer>

          {engagement && (
            <div className="mt-12 max-w-[68ch]">
              <Discussion
                postId={note.id}
                title={note.title}
                path={path}
                engagement={engagement}
              />
            </div>
          )}

          {next && (
            <nav
              aria-label="Next note"
              className="group relative mt-14 flex max-w-[68ch] items-center gap-6 rounded-2xl border border-line bg-surface p-6 md:p-8"
            >
              <span className="max-md:hidden">
                <CategoryArt category={next.category} size={96} />
              </span>
              <div>
                <p className="meta mb-2 flex items-center gap-2 pl-[3px] text-muted">
                  <i className="dot" />
                  Next transmission
                </p>
                <p className="mb-3 font-display text-[26px] leading-[1.12] font-semibold tracking-[-0.02em] md:text-[32px]">
                  <Link
                    href={`/blog/${next.slug}`}
                    prefetch={false}
                    className="underline-offset-4 after:absolute after:inset-0 hover:underline"
                  >
                    {next.title}
                  </Link>
                </p>
                <NoteMeta note={next} />
              </div>
            </nav>
          )}
        </div>
      </div>
      <CountView postId={note.id} />
    </article>
  );
}
