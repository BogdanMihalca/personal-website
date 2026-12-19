import Link from "next/link";
import { getNoteCategories, getNotes, type NoteFilter } from "@/lib/data/notes";
import { Arrow } from "./arrow";
import { NoteRows } from "./note-rows";

const TOP_CATEGORIES = 5;

export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";
const list = (value: string | string[] | undefined) =>
  first(value).split(",").filter(Boolean).slice(0, 20);

/** Reads the same URL parameters as the old blog: q, categories, tags and page. */
export async function readFilter(searchParams: SearchParams) {
  const params = await searchParams;
  const page = Number.parseInt(first(params.page), 10);
  return {
    query: first(params.q).trim().slice(0, 100),
    categories: list(params.categories),
    tags: list(params.tags),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

interface NoteIndexProps {
  /** "/blog" or a category page */
  path: string;
  activeCategory?: string;
  filter: NoteFilter;
}

/** Search, category filters, the list and the page links. Works without JavaScript. */
export async function NoteIndex({
  path,
  activeCategory,
  filter,
}: NoteIndexProps) {
  const [categories, result] = await Promise.all([
    getNoteCategories(),
    getNotes(
      activeCategory ? { ...filter, categories: [activeCategory] } : filter
    ),
  ]);
  const top = categories.slice(0, TOP_CATEGORIES);
  const rest = categories.slice(TOP_CATEGORIES);
  const { query, tags } = filter;
  const filtered = !!(query || tags?.length || filter.categories?.length);

  const pageHref = (page: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (filter.categories?.length)
      params.set("categories", filter.categories.join());
    if (tags?.length) params.set("tags", tags.join());
    if (page > 1) params.set("page", String(page));
    return params.size ? `${path}?${params}` : path;
  };

  const categoryLink = ({ name, slug, count }: (typeof categories)[number]) => (
    <li key={slug}>
      <Link
        href={`/blog/category/${slug}`}
        prefetch={false}
        aria-current={slug === activeCategory ? "page" : undefined}
        className="chip aria-[current]:border-ink aria-[current]:font-medium"
      >
        {name}
        <span className="num text-[11px] text-muted">{count}</span>
      </Link>
    </li>
  );

  return (
    <div className="wrap pb-14 md:pb-20">
      <div className="flex flex-col gap-5 py-6 md:py-8 lg:flex-row lg:items-start lg:justify-between">
        <nav aria-label="Categories">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link
                href="/blog"
                prefetch={false}
                aria-current={
                  path === "/blog" && !filtered ? "page" : undefined
                }
                className="chip aria-[current]:border-ink aria-[current]:font-medium"
              >
                All
              </Link>
            </li>
            {top.map(categoryLink)}
          </ul>
          {rest.length > 0 && (
            <details
              className="mt-2"
              open={rest.some(({ slug }) => slug === activeCategory)}
            >
              <summary className="chip list-none">More</summary>
              <ul className="mt-2 flex flex-wrap gap-2">
                {rest.map(categoryLink)}
              </ul>
            </details>
          )}
        </nav>
        <form action={path} role="search" className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            maxLength={100}
            aria-label="Search notes"
            placeholder="Search notes"
            className="input h-[34px] w-full min-w-0 lg:w-[240px]"
          />
          <button type="submit" className="chip">
            Search
          </button>
        </form>
      </div>

      {filtered && (
        <p className="border-t border-line py-4 text-[15px] text-body">
          {result.total} {result.total === 1 ? "note" : "notes"}
          {query && <> for “{query}”</>}
          {tags?.length ? <> tagged {tags.join(", ")}</> : null}
          {filter.categories?.length ? (
            <> in {filter.categories.join(", ")}</>
          ) : null}
          {" · "}
          <Link href={path} prefetch={false} className="text-link">
            Clear
          </Link>
        </p>
      )}

      <div className="border-y border-line">
        {result.notes.length > 0 ? (
          <NoteRows notes={result.notes} heading="h2" />
        ) : (
          <p className="py-10 text-muted">Nothing here. Try another word.</p>
        )}
      </div>

      {result.pageCount > 1 && (
        <nav
          aria-label="Pages"
          className="flex items-center justify-between gap-4 pt-5"
        >
          {result.page > 1 ? (
            <Link
              href={pageHref(result.page - 1)}
              prefetch={false}
              rel="prev"
              className="text-link"
            >
              Newer
            </Link>
          ) : (
            <span />
          )}
          <span className="label text-muted">
            Page {result.page} of {result.pageCount}
          </span>
          {result.page < result.pageCount ? (
            <Link
              href={pageHref(result.page + 1)}
              prefetch={false}
              rel="next"
              className="text-link"
            >
              Older
              <Arrow />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
