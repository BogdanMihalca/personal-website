import { getPassBook } from "@/lib/iss";
import { home } from "@/site.config";
import { PassFacts } from "./pass-facts";
import { SkyNow } from "./sky-now";

/**
 * The sky over home: the weather now and the next time the ISS can be seen.
 * A card beside the name on desktop, a short strip under the actions on phones.
 */
export async function PassCard() {
  const book = await getPassBook();
  if (!book.passes) return null; // never show old data as if it were live
  return (
    <aside
      aria-label={`The sky over ${home.city}`}
      data-pass-card
      className="col-span-4 col-start-9 row-span-5 row-start-1 self-end rounded-xl border border-line bg-surface px-3.5 py-3 max-lg:mt-[22px] lg:rounded-2xl lg:px-5 lg:py-[18px]"
    >
      <p className="meta text-muted max-lg:hidden">{home.city} right now</p>
      <SkyNow />
      <hr className="my-2.5 border-line lg:my-4" />
      <p className="meta flex items-center gap-2 pl-[3px] text-muted">
        <i className="dot" />
        Next visible ISS pass
      </p>
      <PassFacts book={book} />
    </aside>
  );
}
