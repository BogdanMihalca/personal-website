import Link from "next/link";
import {
  getNoteCategories,
  getNotes,
  lengths,
  type NoteFilter,
  type NoteLength,
} from "@/lib/data/notes";
import { Arrow } from "./arrow";
import { Horizon } from "./horizon";
import { CategoryDot, NoteRows } from "./note-rows";
import { TopicsMenu } from "./topics-menu";

const TOP_CATEGORIES = 5;

const lengthNames: Record<NoteLength, [name: string, minutes: string]> = {
  short: ["Coffee read", "≤ 5 min"],
  long: ["Deep dive", "10+ min"],
};

/** Filters have to fit in one row, so long names get a short form there. */
const shortNames: Record<string, string> = {
  ai: "AI",
  "business-tech": "Business",
  cybersecurity: "Security",
  "health-tech": "Health",
  software: "Software",
  "sustainability-tech": "Sustainability",
  "web-dev": "Web",
};

export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";
const isLength = (value: string): value is NoteLength =>
  Object.hasOwn(lengths, value);
const list = (value: string | string[] | undefined) =>
  first(value).split(",").filter(Boolean).slice(0, 20);

/** Reads the same URL parameters as the old blog: q, categories, tags and page.
    `time` is new. */
export async function readFilter(searchParams: SearchParams) {
  const params = await searchParams;
  const page = Number.parseInt(first(params.page), 10);
  const time = first(params.time);
  return {
    query: first(params.q).trim().slice(0, 100),
    categories: list(params.categories),
    tags: list(params.tags),
    length: isLength(time) ? time : undefined,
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
  const activeInRest = rest.find(({ slug }) => slug === activeCategory);
  const { query, tags, length } = filter;
  const filtered = !!(
    query ||
    tags?.length ||
    length ||
    filter.categories?.length
  );

  const pageHref = (page: number, time: NoteLength | null = length ?? null) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (filter.categories?.length)
      params.set("categories", filter.categories.join());
    if (tags?.length) params.set("tags", tags.join());
    if (time) params.set("time", time);
    if (page > 1) params.set("page", String(page));
    return params.size ? `${path}?${params}` : path;
  };

  const selectedCategory =
    activeCategory ??
    (filter.categories?.length === 1 ? filter.categories[0] : undefined);

  const categoryLink = (
    { name, slug, count }: (typeof categories)[number],
    className = ""
  ) => (
    <li key={slug} className={`min-w-0 max-lg:flex-none ${className}`}>
      <Link
        href={`/blog/category/${slug}`}
        title={shortNames[slug] && name}
        prefetch={false}
        aria-current={slug === selectedCategory ? "page" : undefined}
        className="chip max-w-full whitespace-nowrap aria-[current]:border-ink aria-[current]:font-medium"
      >
        <CategoryDot category={name} />
        <span className="truncate">{shortNames[slug] ?? name}</span>
        <span className="num text-[11px] text-muted">{count}</span>
      </Link>
    </li>
  );

  return (
    <div className="tint tint-archive">
      <Horizon shape="low" />
      <div className="wrap pb-[calc(var(--hills)+56px)] md:pb-[calc(var(--hills)+72px)]">
        <div className="pt-8 pb-5 md:pt-10">
          {/* One block over the list: how long, what words, which topic */}
          <div className="filter-block plate">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <ul aria-label="More ways to pick" className="flex flex-wrap gap-2">
                {(Object.keys(lengthNames) as NoteLength[]).map((name) => {
                  const [label, minutes] = lengthNames[name];
                  const active = name === length;
                  return (
                    <li key={name}>
                      <Link
                        // Pressed again, it lets go
                        href={pageHref(1, active ? null : name)}
                        prefetch={false}
                        rel="nofollow"
                        aria-current={active ? "true" : undefined}
                        className="chip aria-[current]:border-ink aria-[current]:font-medium"
                      >
                        {label}
                        <span className="num text-[11px] text-muted">
                          {minutes}
                        </span>
                      </Link>
                    </li>
                  );
                })}
                <li>
                  {/* The address answers with another note every time */}
                  <Link
                    href="/blog/random"
                    prefetch={false}
                    rel="nofollow"
                    className="chip"
                  >
                    Surprise me
                    <Arrow />
                  </Link>
                </li>
              </ul>
              <form
                action={path}
                role="search"
                className="flex flex-none gap-2 max-lg:order-first"
              >
                {length && <input type="hidden" name="time" value={length} />}
                {tags?.length ? (
                  <input type="hidden" name="tags" value={tags.join(",")} />
                ) : null}
                {!activeCategory && filter.categories?.length ? (
                  <input
                    type="hidden"
                    name="categories"
                    value={filter.categories.join(",")}
                  />
                ) : null}
                <input
                  type="search"
                  name="q"
                  defaultValue={query}
                  maxLength={100}
                  aria-label="Search notes"
                  placeholder="Search notes"
                  className="input h-[34px] w-full min-w-0 lg:w-[220px]"
                />
                <button type="submit" className="chip">
                  Search
                </button>
              </form>
            </div>
              <nav aria-label="Categories" className="min-w-0">
                {/* One line: a strip to swipe on phones, a More menu on desktop */}
                <ul className="flex gap-2 max-lg:-mx-3.5 max-lg:overflow-x-auto max-lg:px-3.5 max-lg:py-1 max-lg:[scrollbar-width:none]">
                  <li className="flex-none">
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
                  {activeInRest && categoryLink(activeInRest)}
                  {top.map((category) => categoryLink(category))}
                  {rest
                    .filter((category) => category !== activeInRest)
                    .map((category) => categoryLink(category, "lg:hidden"))}
                  {rest.length > 0 && (
                    <li className="flex-none max-lg:hidden">
                      <TopicsMenu label={`+ ${rest.length} more topics`}>
                        {rest.map((category) => categoryLink(category))}
                      </TopicsMenu>
                    </li>
                  )}
                </ul>
              </nav>
          </div>
        </div>

        {filtered && (
          <p className="pb-4 text-[15px] text-body">
            {result.total} {result.total === 1 ? "note" : "notes"}
            {query && <> for “{query}”</>}
            {length && <> of {lengthNames[length][1].replace("≤", "up to")}</>}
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

        <div className="border-b border-line">
          {result.notes.length > 0 ? (
            <NoteRows notes={result.notes} heading="h2" preview />
          ) : (
            <p className="py-10 text-muted">
              {query
                ? "Nothing here. Try another word."
                : "No notes match those filters."}
            </p>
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
                className="btn"
              >
                Newer
              </Link>
            ) : (
              <span />
            )}
            <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span className="label whitespace-nowrap text-muted">
                Page {result.page} of {result.pageCount}
              </span>
              <span className="route-nodes">
                {(() => {
                  const total = result.pageCount;
                  const maxDots = 10;
                  let start = 1;
                  let end = total;
                  if (total > maxDots) {
                    start = Math.max(1, Math.min(result.page - 4, total - maxDots + 1));
                    end = Math.min(total, start + maxDots - 1);
                  }
                  return Array.from({ length: end - start + 1 }, (_, i) => {
                    const p = start + i;
                    return (
                      <Link
                        key={p}
                        href={pageHref(p)}
                        prefetch={false}
                        aria-label={`Page ${p}`}
                        aria-current={p === result.page ? "page" : undefined}
                      />
                    );
                  });
                })()}
              </span>
            </span>
            {result.page < result.pageCount ? (
              <Link
                href={pageHref(result.page + 1)}
                prefetch={false}
                rel="next"
                className="btn"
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
    </div>
  );
}
