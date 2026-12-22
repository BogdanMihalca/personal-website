import Link from "next/link";
import type { HomeNotes } from "@/lib/data/notes";
import { Arrow } from "../arrow";
import { Channel } from "../channel";
import { FrameKeeper } from "../frame/keeper";
import { NoteMeta, NoteRows } from "../note-rows";
import { CardPicture } from "../start-here";

export function Notes({ lead, notes, total }: HomeNotes) {
  return (
    <Channel id="notes" tone="writing" channel="CH-03" horizon="low">
      <header
        data-reveal
        className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"
      >
        <h2
          id="notes-title"
          className="text-[40px] leading-none font-medium tracking-[-0.025em] md:text-[52px]"
        >
          <span className="rise">Writing</span>
        </h2>
        <p className="text-muted max-md:hidden">
          Code, coffee, places and passing thoughts, {total} notes so far
        </p>
      </header>

      {lead && (
        <article
          data-reveal
          className="group relative mt-8 plate lead-card rounded-2xl p-6 md:p-9 lg:mt-12 lg:grid lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-10 lg:p-8"
        >
          <div className="max-lg:mb-6">
            <CardPicture
              note={lead}
              sizes="(max-width: 1023px) calc(100vw - 96px), 480px"
            />
          </div>
          <div>
            <h3 className="text-[30px] leading-[1.06] font-medium tracking-[-0.025em] text-balance md:text-[44px]">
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
      <FrameKeeper />
    </Channel>
  );
}
