import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/site/arrow";
import { CountView } from "@/components/site/count-view";
import { Discussion } from "@/components/site/discussion";
import { Figure, Frame } from "@/components/site/frame";
import { FrameKeeper } from "@/components/site/frame/keeper";
import { NoteTools } from "@/components/site/note/tools";
import { NoteMeta } from "@/components/site/note-rows";
import { PageHeader } from "@/components/site/page-header";
import { CardPicture } from "@/components/site/start-here";
import { CategoryArt, categoryColor } from "@/components/site/spot-art";
import { ContentRenderer, noteSections } from "@/lib/content-renderer";
import { getEngagement } from "@/lib/data/engagement";
import { getNextNote, getNote, getRelatedNotes } from "@/lib/data/notes";
import { formatDate } from "@/lib/format-date";
import { isPicture } from "@/lib/picture";
import { pictureSizes } from "@/lib/picture-size";
import { summarise } from "@/lib/summary";
import {
  Breadcrumbs,
  JsonLd,
  pageMetadata,
  personRef,
  shareImage,
} from "@/lib/seo";
import { home, minViewsShown, person, siteUrl } from "@/site.config";
import { reading } from "./fonts";

interface NotePageProps {
  params: Promise<{ slug: string }>;
}

/**
 * A share image set by hand. The automation fills in the note's own picture
 * there, and the drawn card already holds that one in its frame.
 */
const ownShareImage = (
  note: NonNullable<Awaited<ReturnType<typeof getNote>>>
) => {
  const raw = note.seo?.ogImage?.trim();
  return raw && raw !== note.mainImage && isPicture(raw) ? raw : undefined;
};

const safeCanonical = (raw: string | null | undefined, fallback: string) => {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  try {
    return new URL(trimmed).protocol === "https:" ? trimmed : fallback;
  } catch {
    return fallback;
  }
};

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
    // A shared link shows the note's own title, not the plain one for search
    title: note.seo?.ogTitle || note.title,
    description: note.seo?.ogDesc || note.shortDesc || description,
    ...(ownShareImage(note) && {
      images: [{ url: ownShareImage(note)!, alt: title }],
    }),
  };

  return {
    ...metadata,
    keywords: note.seo?.keywords || note.tags.map(({ tag }) => tag.name),
    authors: [{ name: person.name, url: siteUrl }],
    alternates: {
      ...metadata.alternates,
      canonical: safeCanonical(note.seo?.canonicalUrl, path),
      types: {
        ...metadata.alternates?.types,
        "text/markdown": `${path}.md`,
      },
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
  const [engagement, next, sizes] = await Promise.all([
    getEngagement(note.id),
    getNextNote(note.slug, date),
    pictureSizes(note.content),
  ]);
  const related = await getRelatedNotes(note, next?.slug);
  const { lines: summary, content } = summarise(note.content, note.title);
  // A contents list only helps once there are a few sections
  const sections = noteSections(content, note.title);
  const image = isPicture(note.mainImage) ? note.mainImage.trim() : null;
  const minutes = note.readingTime ? `${note.readingTime} min read` : null;
  // Not the first paragraph as a stand-in: the reader is about to see it
  const intro = note.shortDesc?.trim() || note.seo?.metaDesc;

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
          image: ownShareImage(note) || siteUrl + shareImage(path),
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
        tone="notes"
        eyebrow={
          note.category && (
            <Link
              href={`/blog/category/${note.category.slug}`}
              prefetch={false}
              className="note-eyebrow"
            >
              {note.category.name}
            </Link>
          )
        }
        title={note.title}
        intro={intro}
        overlap={!!image}
      >
        <p className="meta mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-muted">
          <time className="label" dateTime={date.toISOString()}>
            {formatDate(date)}
          </time>
          {note.readingTime ? <span>{note.readingTime} min</span> : null}
          {engagement && engagement.views >= minViewsShown && (
            <span>{engagement.views.toLocaleString("en-GB")} views</span>
          )}
          <NoteTools postId={note.id} title={note.title} path={path} />
        </p>
      </PageHeader>

      {image && (
        <div className="wrap grid-12">
          <Figure
            src={image}
            alt={`Illustration for “${note.title}”`}
            category={note.category?.name}
            number={1}
            facts={[note.category?.name, formatDate(date), minutes]}
            ratio="16 / 9"
            sizes="(max-width: 1023px) 100vw, 1000px"
            eager
            className="note-figure col-span-10 col-start-3"
          />
        </div>
      )}
      <FrameKeeper />

      <div className="wrap grid-12 py-9 md:py-14">
        {sections.length >= 3 && (
          <aside className="rail-column col-span-3">
            <nav aria-label="Chapters" className="rail">
              <p className="meta mb-3 text-muted">Chapters</p>
              <ol>
                {sections.map(({ id, text }) => (
                  <li key={id}>
                    <a href={`#${id}`}>{text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        )}
        <div className="note-column col-span-9 col-start-4 text-[17px] leading-[1.65] md:text-[18px]">
          {sections.length >= 3 && (
            <details className="mobile-chapters mb-6 rounded-lg border border-line bg-surface px-4 py-3 lg:hidden">
              <summary className="meta cursor-pointer text-muted">
                Chapters ({sections.length})
              </summary>
              <ol className="mt-3 space-y-2 text-[15px]">
                {sections.map(({ id, text }) => (
                  <li key={id}>
                    <a href={`#${id}`} className="text-link">
                      {text}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}
          {summary.length > 0 && (
            <aside aria-labelledby="summary-title" className="summary plate">
              <h2 id="summary-title" className="meta font-sans text-muted">
                Transmission summary
              </h2>
              <ul>
                {summary.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </aside>
          )}
          <div
            className={`reading-text ${reading.variable}`}
            style={
              {
                "--cat": categoryColor(note.category?.name ?? ""),
              } as CSSProperties
            }
          >
            <ContentRenderer
              content={content}
              title={note.title}
              figures={{
                sizes,
                before: image ? 1 : 0,
                category: note.category?.name,
              }}
            />
          </div>

          <footer className="mt-12 max-w-[68ch] pt-2">
            {note._count.runs > 0 && (
              <p className="mb-6 text-[14px] text-muted">
                Researched and drafted with my own pipeline; facts checked,
                opinions kept, and edited by me.
              </p>
            )}
            {note.tags.length > 0 && (
              <ul
                aria-label="Tags"
                className="meta dotted mb-6 [overflow-wrap:anywhere] text-muted"
              >
                {note.tags.map(({ tag }) => (
                  <li key={tag.slug}>
                    <Link
                      href={`/blog?tags=${encodeURIComponent(tag.slug)}`}
                      prefetch={false}
                      className="underline-offset-4 hover:text-ink hover:underline"
                    >
                      {tag.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {engagement && (
              <Discussion
                postId={note.id}
                title={note.title}
                path={path}
                engagement={engagement}
              />
            )}
          </footer>

          <aside
            aria-label="About the author"
            className="author-card plate mt-10"
          >
            <Image
              src={person.portrait.src}
              alt={person.portrait.alt}
              width={56}
              height={56}
              sizes="56px"
              className="author-avatar"
            />
            <div>
              <p className="font-display text-[17px] font-semibold">
                {person.name}
              </p>
              <p className="text-[15px] text-body">
                {person.role} in {home.city}. Writes these from the ground
                station.
              </p>
              <p className="mt-1 text-[15px]">
                <Link href="/about" prefetch={false} className="text-link">
                  About
                </Link>
                <span aria-hidden className="px-2 text-muted">
                  ·
                </span>
                <Link href="/contact" prefetch={false} className="text-link">
                  Contact
                </Link>
                <span aria-hidden className="px-2 text-muted">
                  ·
                </span>
                <Link href="/blog" prefetch={false} className="text-link">
                  All notes
                  <Arrow />
                </Link>
              </p>
            </div>
          </aside>

          {next && (
            <nav
              aria-label="Next note"
              className="next-card dusk group relative mt-10 flex max-w-[68ch] items-center gap-6 rounded-2xl border border-line p-6 md:p-8"
            >
              {next.image ? (
                <Frame
                  src={next.image}
                  alt=""
                  category={next.category}
                  ratio="16 / 10"
                  sizes="240px"
                  className="w-[220px] flex-none max-md:hidden"
                />
              ) : (
                <span className="max-md:hidden">
                  <CategoryArt category={next.category} size={96} />
                </span>
              )}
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

          {related.length > 0 && (
            <section aria-labelledby="related-title" className="related mt-10">
              <h2
                id="related-title"
                className="text-[22px] leading-tight tracking-[-0.015em]"
              >
                On the same frequency
              </h2>
              <ul className="mt-4 grid gap-4 md:grid-cols-2">
                {related.map((other) => (
                  <li key={other.slug} className="start-card plate group">
                    <CardPicture
                      note={other}
                      sizes="(max-width: 719px) 100vw, 420px"
                      bare
                    />
                    <h3 className="mt-2 mb-3 text-[19px] leading-snug tracking-[-0.012em]">
                      <Link
                        href={`/blog/${other.slug}`}
                        prefetch={false}
                        className="after:absolute after:inset-0"
                      >
                        {other.title}
                      </Link>
                    </h3>
                    <div className="mt-auto">
                      <NoteMeta note={other} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
      <CountView postId={note.id} />
    </article>
  );
}
