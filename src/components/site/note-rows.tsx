import Link from "next/link";
import type { Note } from "@/lib/data/notes";
import { formatDate } from "@/lib/format-date";
import { Arrow } from "./arrow";

const dots = ["--terracotta", "--sea", "--pine", "--sandstone", "--muted"];

/** Categories come and go with the post automation, so the name picks the colour. */
function dotColor(category: string) {
  let sum = 0;
  for (const letter of category) sum = (sum * 31 + letter.charCodeAt(0)) % 997;
  return `var(${dots[sum % dots.length]})`;
}

export function CategoryDot({ category }: { category: string }) {
  return (
    <i
      className="mr-2 inline-block size-[7px] rounded-full align-[0.05em]"
      style={{ background: dotColor(category) }}
      aria-hidden
    />
  );
}

/** Date, category and read time in one line. */
export function NoteMeta({ note }: { note: Note }) {
  return (
    <p className="label flex flex-wrap gap-x-4 gap-y-1 text-muted">
      <time dateTime={note.date.toISOString()}>{formatDate(note.date)}</time>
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
}

/** Date, category, title and read time, one note per row. */
export function NoteRows({ notes, heading: Heading }: NoteRowsProps) {
  return (
    <ul>
      {notes.map((note) => (
        <li
          key={note.slug}
          data-reveal
          className="group grid-12 relative items-baseline border-t border-line py-3.5 md:py-4"
        >
          <p className="label text-muted max-lg:inline lg:col-span-2 lg:truncate">
            <time dateTime={note.date.toISOString()}>
              {formatDate(note.date)}
            </time>
          </p>
          {note.category && (
            <p className="label text-muted max-lg:ml-4 max-lg:inline lg:col-span-2 lg:truncate">
              <CategoryDot category={note.category} />
              {note.category}
            </p>
          )}
          <Heading className="text-lg leading-snug font-medium tracking-[-0.01em] transition-transform duration-200 max-lg:mt-1 motion-safe:group-hover:translate-x-1.5 md:text-xl lg:col-span-7 lg:col-start-5">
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
