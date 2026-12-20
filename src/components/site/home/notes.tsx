import Link from "next/link";
import type { HomeNotes } from "@/lib/data/notes";
import { Arrow } from "../arrow";
import { Channel } from "../channel";
import { NoteMeta, NoteRows } from "../note-rows";
import { CategoryArt } from "../spot-art";

export function Notes({ lead, notes, total }: HomeNotes) {
  return (
    <Channel id="notes" tone="writing" channel="CH-03" horizon="low">
      <header
        data-reveal
        className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"
      >
        <h2
          id="notes-title"
          className="text-[40px] leading-none font-semibold tracking-[-0.025em] md:text-[52px]"
        >
          <span className="rise">Writing</span>
        </h2>
        <p className="text-muted max-md:hidden">
          Software, AI and security, {total} notes so far
        </p>
      </header>

      {lead && (
        <article
          data-reveal
          className="group relative mt-8 rounded-2xl border border-line bg-surface p-6 md:p-9 lg:mt-12 lg:grid lg:grid-cols-[168px_1fr] lg:items-center lg:gap-10 lg:p-12"
        >
          <span className="small-art max-lg:hidden">
            <CategoryArt category={lead.category} size={168} />
          </span>
          <div>
            <span className="mb-4 block lg:hidden">
              <CategoryArt category={lead.category} size={72} />
            </span>
            <h3 className="text-[30px] leading-[1.06] font-semibold tracking-[-0.025em] text-balance md:text-[44px]">
              <Link
                href={`/blog/${lead.slug}`}
                prefetch={false}
                className="decoration-accent decoration-2 underline-offset-[6px] after:absolute after:inset-0 hover:underline"
              >
                {lead.title}
              </Link>
            </h3>
            {lead.standfirst && (
              <p className="mt-4 max-w-[58ch] text-lg leading-[1.5] text-body md:text-[20px]">
                {lead.standfirst}
              </p>
            )}
            <div className="mt-5">
              <NoteMeta note={lead} />
            </div>
          </div>
        </article>
      )}

      <div className="mt-6 lg:mt-10">
        <NoteRows notes={notes} heading="h3" art />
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
