import { Suspense, type ReactNode } from "react";
import { UserRole } from "@prisma/client";
import type { CurrentUser } from "@/lib/auth-guards";
import {
  getAuthorStats,
  getBlogSummaryStats,
  getCategoryStats,
  getCommentStats,
  getGrowthStats,
  getMostCommentedPosts,
  getMostLikedPosts,
  getMostViewedPosts,
  getReferralStats,
  getTagStats,
  getViewsOverTime,
} from "@/lib/db-actions/blog-statistics-actions";
import { statusName } from "./status-name";

const DAYS = 30;
const number = new Intl.NumberFormat("en-GB");
const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function Statistics({ user }: { user: CurrentUser }) {
  return (
    <Suspense fallback={<p className="label py-10 text-muted">Counting…</p>}>
      <Numbers user={user} />
    </Suspense>
  );
}

async function Numbers({ user }: { user: CurrentUser }) {
  const [
    summary,
    author,
    views,
    viewed,
    liked,
    commented,
    categories,
    tags,
    comments,
    referrals,
    growth,
  ] = await Promise.all([
    getBlogSummaryStats(),
    getAuthorStats(user.id),
    getViewsOverTime(DAYS),
    getMostViewedPosts(7),
    getMostLikedPosts(7),
    getMostCommentedPosts(7),
    getCategoryStats(),
    getTagStats(10),
    getCommentStats(),
    getReferralStats(DAYS),
    getGrowthStats(DAYS),
  ]);

  const sources = new Map<string, number>();
  for (const { source, count } of referrals) {
    sources.set(source, (sources.get(source) ?? 0) + count);
  }

  return (
    <div className="space-y-12">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-line bg-line lg:grid-cols-4">
        <Figure name="Views" value={summary.totalViews} trend={growth.views} />
        <Figure name="Published notes" value={summary.totalPublishedPosts} />
        <Figure
          name="Comments"
          value={summary.totalComments}
          trend={growth.comments}
        />
        <Figure name="Likes" value={summary.totalLikes} trend={growth.likes} />
      </dl>
      <p className="max-w-[70ch] text-[15px] text-muted">
        One view is one reader, on one note, on one day, after five seconds on
        the page. Known bots and signed-in staff are left out.
      </p>

      <Block title={`Views per day, last ${DAYS} days`}>
        <ViewsChart data={views} />
      </Block>

      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-3">
        <Block title="Most viewed">
          <TopNotes
            notes={viewed.map((post) => ({
              ...post,
              count: post._count.views,
            }))}
          />
        </Block>
        <Block title="Most liked">
          <TopNotes
            notes={liked.map((post) => ({ ...post, count: post._count.likes }))}
          />
        </Block>
        <Block title="Most discussed">
          <TopNotes
            notes={commented.map((post) => ({
              ...post,
              count: post._count.comments,
            }))}
          />
        </Block>
      </div>

      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <Block title="Notes by category">
          <Bars
            rows={categories
              .map(({ name, posts }) => ({ name, count: posts }))
              .filter(({ count }) => count > 0)
              .sort((a, b) => b.count - a.count)}
          />
        </Block>
        <div className="space-y-12">
          <Block title="Notes by status">
            <Bars
              rows={[
                { name: "Published", count: summary.totalPublishedPosts },
                { name: "Draft", count: summary.totalDrafts },
                { name: "Scheduled", count: summary.totalScheduledPosts },
                { name: "Archived", count: summary.totalArchivedPosts },
              ]}
            />
          </Block>
          <Block title="Top tags">
            <Bars
              rows={tags.map(({ name, posts }) => ({ name, count: posts }))}
            />
          </Block>
        </div>
        <Block title="Comments by status">
          <Bars
            rows={comments.map(({ status, count }) => ({
              name: statusName(status),
              count,
            }))}
          />
        </Block>
        {user.role === UserRole.ADMIN && (
          <Block title={`Where readers came from, last ${DAYS} days`}>
            <Bars
              rows={[...sources]
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count)}
            />
          </Block>
        )}
      </div>

      <Block title="Your own notes">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-line bg-line lg:grid-cols-4">
          <Figure name="Notes" value={author.authorPosts} />
          <Figure name="Views" value={author.authorViews} />
          <Figure name="Likes" value={author.authorLikes} />
          <Figure name="Comments" value={author.authorComments} />
        </dl>
      </Block>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-[22px] leading-tight font-semibold tracking-[-0.02em]">
        {title}
      </h2>
      {children}
    </section>
  );
}

interface FigureProps {
  name: string;
  value: number;
  trend?: { current: number; growth: number };
}

function Figure({ name, value, trend }: FigureProps) {
  return (
    <div className="flex flex-col bg-surface p-4 md:p-5">
      <dt className="label text-muted">{name}</dt>
      <dd className="mt-1 text-[34px] leading-none font-semibold tracking-[-0.03em]">
        {number.format(value)}
      </dd>
      {trend && (
        <dd className="label mt-3 text-muted">
          {number.format(trend.current)} in {DAYS} days
          {trend.growth !== 0 &&
            `, ${trend.growth > 0 ? "up" : "down"} ${Math.abs(trend.growth)}%`}
        </dd>
      )}
    </div>
  );
}

const none = <p className="text-muted">Nothing to show yet.</p>;

function TopNotes({
  notes,
}: {
  notes: { id: number; title: string; slug: string; count: number }[];
}) {
  const counted = notes.filter(({ count }) => count > 0);
  if (!counted.length) return none;
  return (
    <ol>
      {counted.map(({ id, title, slug, count }) => (
        <li
          key={id}
          className="flex items-baseline justify-between gap-4 border-t border-line py-2.5 text-[15px]"
        >
          <a
            href={`/blog/${slug}`}
            className="underline-offset-4 hover:underline"
          >
            {title}
          </a>
          <span className="num text-[13px]">{number.format(count)}</span>
        </li>
      ))}
    </ol>
  );
}

/** One measure in one colour, with the value written next to every bar. */
function Bars({ rows }: { rows: { name: string; count: number }[] }) {
  const max = Math.max(...rows.map(({ count }) => count), 0);
  if (!max) return none;
  return (
    <ul className="space-y-2.5 text-[15px]">
      {rows.map(({ name, count }) => (
        <li
          key={name}
          className="grid grid-cols-[minmax(0,9rem)_1fr_3rem] items-center gap-3"
        >
          <span className="truncate" title={name}>
            {name}
          </span>
          <span aria-hidden className="h-2.5">
            <span
              className="block h-full rounded-r-[4px] bg-accent"
              style={{ width: `${(count / max) * 100}%` }}
            />
          </span>
          <span className="num text-right text-[13px]">
            {number.format(count)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Daily bars with a tooltip on hover or focus, and the numbers as a table. */
function ViewsChart({ data }: { data: { date: string; views: number }[] }) {
  const byDate = new Map(data.map(({ date, views }) => [date, views]));
  const today = new Date();
  const days = Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() - (DAYS - 1 - i));
    return { date, views: byDate.get(date.toISOString().slice(0, 10)) ?? 0 };
  });
  const max = Math.max(...days.map(({ views }) => views));
  if (!max) return none;

  return (
    <figure>
      <div className="label mb-1 text-muted">{number.format(max)}</div>
      <div
        aria-hidden
        className="flex h-[200px] items-stretch gap-[2px] border-y border-line"
      >
        {days.map(({ date, views }, i) => (
          <div
            key={date.toISOString()}
            className="group relative flex grow items-end justify-center hover:bg-accent-soft"
          >
            <div
              className="w-full max-w-[24px] rounded-t-[4px] bg-accent"
              style={{ height: `${(views / max) * 100}%` }}
            />
            <div
              className={`panel pointer-events-none absolute bottom-full z-10 mb-1 hidden px-2.5 py-1.5 text-[13px] whitespace-nowrap group-hover:block ${
                i < DAYS / 2 ? "left-0" : "right-0"
              }`}
            >
              <b>{number.format(views)}</b> views, {day.format(date)}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="label mt-2 flex justify-between text-muted">
        <span>{day.format(days[0].date)}</span>
        <span>{day.format(days[Math.floor(DAYS / 2)].date)}</span>
        <span>{day.format(days[DAYS - 1].date)}</span>
      </div>
      <details className="mt-4">
        <summary className="text-link cursor-pointer">Show the numbers</summary>
        <table className="num mt-3 text-[13px]">
          <thead className="text-left text-muted">
            <tr>
              <th className="pr-8 font-normal">Day</th>
              <th className="font-normal">Views</th>
            </tr>
          </thead>
          <tbody>
            {days.map(({ date, views }) => (
              <tr key={date.toISOString()}>
                <td className="pr-8">{day.format(date)}</td>
                <td>{number.format(views)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
