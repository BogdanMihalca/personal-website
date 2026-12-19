import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/site/arrow";
import { CountView } from "@/components/site/count-view";
import { formatDate } from "@/lib/format-date";
import { Discussion } from "@/components/site/discussion";
import { PageHeader } from "@/components/site/page-header";
import { ContentRenderer } from "@/lib/content-renderer";
import { getEngagement } from "@/lib/data/engagement";
import { getNote } from "@/lib/data/notes";
import {
  Breadcrumbs,
  JsonLd,
  pageMetadata,
  personRef,
  shareImage,
} from "@/lib/seo";
import { minViewsShown, person, siteUrl } from "@/site.config";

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
  const engagement = await getEngagement(note.id);

  return (
    <article>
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
          image: siteUrl + shareImage(path),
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
        label="CH-03 · Note"
        title={note.title}
        intro={note.shortDesc || undefined}
      >
        <p className="label mt-6 flex flex-wrap gap-x-5 gap-y-1 text-muted">
          <time dateTime={date.toISOString()}>{formatDate(date)}</time>
          {note.category && (
            <Link
              href={`/blog/category/${note.category.slug}`}
              prefetch={false}
              className="text-accent underline-offset-4 hover:underline"
            >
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
          <ContentRenderer content={note.content} />

          <footer className="mt-12 max-w-[68ch] border-t border-line pt-6">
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
        </div>
      </div>
      <CountView postId={note.id} />
    </article>
  );
}
