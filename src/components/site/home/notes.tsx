import Link from "next/link";
import type { HomeNotes } from "@/lib/data/notes";
import { Arrow } from "../arrow";
import { Channel } from "../channel";
import { NoteMeta, NoteRows } from "../note-rows";

export function Notes({ lead, notes, total }: HomeNotes) {
  return (
    <Channel id="notes" tone="writing">
      <header data-reveal className="grid-12 items-baseline">
        <p className="label col-span-3 text-muted">CH-03 · Notes</p>
        <h2
          id="notes-title"
          className="col-span-6 text-[26px] leading-none font-semibold tracking-[-0.025em] max-lg:mt-2 md:text-[32px]"
        >
          <span className="rise">Writing</span>
        </h2>
        <p className="label col-span-3 text-right text-muted max-lg:hidden">
          {total} notes
        </p>
      </header>

      {lead && (
        <article
          data-reveal
          className="relative mt-9 max-w-[880px] lg:mt-12 lg:ml-[25%] lg:pl-1.5"
        >
          <NoteMeta note={lead} />
          <h3 className="mt-3 text-[32px] leading-[1.06] font-semibold tracking-[-0.03em] text-balance md:text-[46px]">
            <Link
              href={`/blog/${lead.slug}`}
              prefetch={false}
              className="decoration-accent decoration-2 underline-offset-[6px] after:absolute after:inset-0 hover:underline"
            >
              {lead.title}
            </Link>
          </h3>
          {lead.standfirst && (
            <p className="voice mt-4 max-w-[34em] text-[21px] leading-[1.4] text-body md:text-[24px]">
              {lead.standfirst}
            </p>
          )}
        </article>
      )}

      <div className="mt-10 lg:mt-16">
        <NoteRows notes={notes} heading="h3" />
      </div>
      <p className="mt-7">
        <Link href="/blog" prefetch={false} className="text-link">
          All {total} notes
          <Arrow />
        </Link>
      </p>
    </Channel>
  );
}
