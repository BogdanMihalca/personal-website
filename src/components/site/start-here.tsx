import Link from "next/link";
import type { Note, StartNote } from "@/lib/data/notes";
import { Arrow } from "./arrow";
import { Frame } from "./frame";
import { CategoryArt } from "./spot-art";

/** A few notes picked by hand, as cards above the archive */
export function StartHere({ notes }: { notes: StartNote[] }) {
  return (
    <section aria-labelledby="start-title" className="wrap pt-8 pb-[calc(var(--hills)+24px)] md:pt-12">
      <h2
        id="start-title"
        className="text-[24px] leading-tight tracking-[-0.015em]"
      >
        Start here
      </h2>
      <ul className="start-here mt-5">
        {notes.map((note) => (
          <li key={note.slug} className="start-card plate group">
            <CardPicture
              note={note}
              sizes="(max-width: 719px) 320px, (max-width: 1311px) 33vw, 400px"
              bare
            />
            <p className="meta mt-3 text-muted">{note.category}</p>
            <h3 className="mt-1 text-[21px] leading-snug tracking-[-0.012em]">
              <Link
                href={`/blog/${note.slug}`}
                prefetch={false}
                className="after:absolute after:inset-0"
              >
                {note.title}
              </Link>
            </h3>
            {note.standfirst && (
              <p className="mt-2 line-clamp-2 text-[15px] text-body">
                {note.standfirst}
              </p>
            )}
            <span className="text-link mt-auto pt-4 text-[15px]" aria-hidden>
              Read
              <Arrow />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The note's picture with its clay glyph in the corner, or the glyph alone */
export function CardPicture({
  note,
  sizes,
  ratio = "16 / 10",
  bare,
}: {
  note: Note;
  sizes: string;
  ratio?: string;
  /** No drawing on a picture: cards side by side often share a category */
  bare?: boolean;
}) {
  return (
    <span className="card-picture" aria-hidden>
      {note.image && (
        <Frame
          src={note.image}
          alt=""
          category={note.category}
          ratio={ratio}
          sizes={sizes}
        />
      )}
      {!(bare && note.image) && (
        <span className="card-glyph">
          <CategoryArt category={note.category} size={64} />
        </span>
      )}
    </span>
  );
}
