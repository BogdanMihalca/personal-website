import Link from "next/link";
import type { Note } from "@/lib/data/notes";
import { Arrow } from "../arrow";
import { Channel } from "../channel";
import { NoteRows } from "../note-rows";

export function Notes({ notes, total }: { notes: Note[]; total: number }) {
  return (
    <Channel
      id="notes"
      code="CH-03"
      name="Notes"
      title="Writing"
      value={`${total} notes · ⌘K to search`}
    >
      <div className="border-t border-line pb-6 md:pb-10">
        <NoteRows notes={notes} heading="h3" />
      </div>
      <p className="border-t border-line pt-4 pb-10 md:pb-14">
        <Link href="/blog" prefetch={false} className="text-link">
          All notes
          <Arrow />
        </Link>
      </p>
    </Channel>
  );
}
