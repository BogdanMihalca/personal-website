import Link from "next/link";
import type { Note } from "@/lib/data/notes";
import { home } from "@/site.config";

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

interface NoteRowsProps {
  notes: Note[];
  /** h3 inside a channel, h2 right under the page title */
  heading: "h2" | "h3";
}

/** Date, category, title and read time, one note per row. */
export function NoteRows({ notes, heading: Heading }: NoteRowsProps) {
  return (
    <ul>
      {notes.map((note) => (
        <li
          key={note.slug}
          data-reveal
          className="grid-12 relative items-baseline border-t border-line py-3.5 first:border-t-0 md:py-4"
        >
          <p className="label text-muted max-lg:inline lg:col-span-2 lg:truncate">
            <time dateTime={note.date.toISOString()}>
              {formatDate(note.date)}
            </time>
          </p>
          {note.category && (
            <p className="label text-muted max-lg:ml-4 max-lg:inline lg:col-span-2 lg:truncate">
              {note.category}
            </p>
          )}
          <Heading className="text-lg leading-snug font-medium tracking-[-0.01em] max-lg:mt-1 md:text-xl lg:col-span-7 lg:col-start-5">
            <Link
              href={`/blog/${note.slug}`}
              prefetch={false}
              className="underline-offset-4 after:absolute after:inset-0 hover:underline"
            >
              {note.title}
            </Link>
          </Heading>
          {note.readingTime ? (
            <p className="label text-right text-muted max-lg:hidden">
              {note.readingTime} min
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
