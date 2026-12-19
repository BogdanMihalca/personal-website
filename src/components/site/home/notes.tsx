import Link from "next/link";
import type { HomeNote } from "@/lib/data/home";
import { home } from "@/site.config";
import { Arrow } from "../arrow";
import { Channel } from "../channel";

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

export function Notes({ notes, total }: { notes: HomeNote[]; total: number }) {
  return (
    <Channel
      id="notes"
      code="CH-03"
      name="Notes"
      title="Writing"
      value={`${total} notes · ⌘K to search`}
    >
      <ul className="pb-6 md:pb-10">
        {notes.map((note) => (
          <li
            key={note.slug}
            data-reveal
            className="grid-12 relative items-baseline border-t border-line py-3.5 md:py-4"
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
            <h3 className="text-lg leading-snug font-medium tracking-[-0.01em] max-lg:mt-1 md:text-xl lg:col-span-7 lg:col-start-5">
              <Link
                href={`/blog/${note.slug}`}
                prefetch={false}
                className="underline-offset-4 after:absolute after:inset-0 hover:underline"
              >
                {note.title}
              </Link>
            </h3>
            {note.readingTime ? (
              <p className="label text-right text-muted max-lg:hidden">
                {note.readingTime} min
              </p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="border-t border-line pt-4 pb-10 md:pb-14">
        <Link href="/blog" prefetch={false} className="text-link">
          All notes
          <Arrow />
        </Link>
      </p>
    </Channel>
  );
}
