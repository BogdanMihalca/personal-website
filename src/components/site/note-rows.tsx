import { Fragment } from "react";
import Link from "next/link";
import type { Note } from "@/lib/data/notes";
import { formatDate } from "@/lib/format-date";
import { Arrow } from "./arrow";
import { small } from "@/lib/picture";
import { RowPreview } from "./frame/row-preview";
import { CategoryArt, categoryColor } from "./spot-art";

export function CategoryDot({ category }: { category: string }) {
  return (
    <i
      className="mr-2 inline-block size-[7px] flex-none rounded-full align-[0.05em]"
      style={{ background: categoryColor(category) }}
      aria-hidden
    />
  );
}

/** The category's clay drawing at text size, in place of a dot in the rows */
function CategoryGlyph({ category }: { category: string }) {
  return (
    <CategoryArt
      category={category}
      size={18}
      className="mr-1.5 inline-block align-[-0.28em]"
    />
  );
}

/** Date, category and read time in one line. */
export function NoteMeta({ note }: { note: Note }) {
  return (
    <p className="meta flex flex-wrap items-baseline gap-x-4 gap-y-1 text-muted">
      <time className="label" dateTime={note.date.toISOString()}>
        {formatDate(note.date)}
      </time>
      {note.category && (
        <span>
          <CategoryDot category={note.category} />
          {note.category}
        </span>
      )}
      {note.readingTime ? <span>{note.readingTime} min</span> : null}
    </p>
  );
}

interface NoteRowsProps {
  notes: Note[];
  /** h3 inside a channel, h2 right under the page title */
  heading: "h2" | "h3";
  /** A drawing of the category appears while one points at a row */
  art?: boolean;
  /** The note's picture does instead, in one frame that follows the pointer */
  preview?: boolean;
}

/** Date, category, title and read time, one note per row. */
export function NoteRows({
  notes,
  heading: Heading,
  art,
  preview,
}: NoteRowsProps) {
  const rows = (
    <ul>
      {notes.map((note, index) => {
        const year = note.date.getUTCFullYear();
        const prevYear =
          index > 0 ? notes[index - 1].date.getUTCFullYear() : year;
        const showYear = preview && index > 0 && year !== prevYear;
        return (
          <Fragment key={note.slug}>
            {showYear && (
              <li
                aria-hidden
                className="label border-t border-line pt-6 pb-2 text-muted"
              >
                {year}
              </li>
            )}
            <li
              data-reveal
              data-preview={
                preview && note.image ? small(note.image, 384) : undefined
              }
              data-minutes={(preview && note.readingTime) || undefined}
              data-color={
                preview ? categoryColor(note.category ?? "") : undefined
              }
              className="note-row group grid-12 relative items-baseline border-t border-line py-3.5 md:py-4"
            >
              <p className="label text-muted max-lg:inline lg:col-span-2">
                <time dateTime={note.date.toISOString()}>
                  {formatDate(note.date)}
                </time>
              </p>
              {note.category && (
                <p className="meta text-muted max-lg:ml-4 max-lg:inline lg:col-span-2 lg:pr-2">
                  <CategoryGlyph category={note.category} />
                  {note.category}
                </p>
              )}
              <Heading className="text-lg leading-snug font-medium tracking-[-0.01em] transition-transform duration-200 max-lg:mt-1 motion-safe:group-hover:translate-x-1.5 md:text-xl lg:col-span-6 lg:col-start-5">
                <Link
                  href={`/blog/${note.slug}`}
                  prefetch={false}
                  className="after:absolute after:inset-0"
                >
                  {note.title}
                </Link>
                <span className="inline-block opacity-0 transition duration-200 group-focus-within:opacity-100 group-hover:opacity-100 motion-safe:-translate-x-2 motion-safe:group-hover:translate-x-0">
                  <Arrow />
                </span>
              </Heading>
              {art && (
                <span className="row-art" aria-hidden>
                  <CategoryArt category={note.category} size={56} />
                </span>
              )}
              {note.readingTime ? (
                <p className="meta col-start-12 text-right text-muted tabular-nums max-lg:hidden">
                  {note.readingTime} min
                </p>
              ) : null}
            </li>
          </Fragment>
        );
      })}
    </ul>
  );
  if (!preview) return rows;
  return (
    <div className="relative">
      {rows}
      <RowPreview />
    </div>
  );
}
