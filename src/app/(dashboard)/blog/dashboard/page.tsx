import Link from "next/link";
import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import { CommentsTable } from "@/components/dashboard/comments-table";
import { IdeasTable } from "@/components/dashboard/ideas-table";
import { LessonsTable } from "@/components/dashboard/lessons-table";
import { PostsTable } from "@/components/dashboard/posts-table";
import { Statistics } from "@/components/dashboard/statistics";
import { TaxonomyTable } from "@/components/dashboard/taxonomy-table";
import { getCurrentUser, isStaff } from "@/lib/auth-guards";
import { getShelves } from "@/lib/data/ideas";
import { countSuggested } from "@/lib/data/lessons";

const tabs = [
  { id: "posts", label: "Notes" },
  { id: "ideas", label: "Ideas", adminsOnly: true },
  { id: "lessons", label: "Lessons", adminsOnly: true },
  { id: "comments", label: "Comments" },
  { id: "categories", label: "Categories", editorsOnly: true },
  { id: "tags", label: "Tags", editorsOnly: true },
  { id: "statistics", label: "Statistics" },
];

interface DashboardPageProps {
  searchParams: Promise<{ tab?: string | string[] }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const user = await getCurrentUser();
  if (!isStaff(user)) redirect("/blog");

  const canEditTaxonomy = user.role !== UserRole.AUTHOR;
  const allowed = tabs.filter(
    (tab) =>
      (canEditTaxonomy || !tab.editorsOnly) &&
      (user.role === UserRole.ADMIN || !tab.adminsOnly)
  );
  const { tab } = await searchParams;
  const current = allowed.find(({ id }) => id === tab) ?? allowed[0];
  const suggested =
    user.role === UserRole.ADMIN ? await countSuggested() : 0;

  return (
    <>
      <h1 className="text-[38px] leading-none font-semibold tracking-[-0.035em] md:text-[56px]">
        {current.label}
      </h1>
      <nav
        aria-label="Dashboard"
        className="mt-7 mb-7 overflow-x-auto border-b border-line"
      >
        <ul className="flex gap-[18px] md:gap-6">
          {allowed.map(({ id, label }) => (
            <li key={id}>
              <Link
                href={`/blog/dashboard?tab=${id}`}
                aria-current={id === current.id ? "page" : undefined}
                className="-mb-px block border-b-2 border-transparent py-3 text-[15px] font-medium text-muted hover:text-ink aria-[current]:border-accent aria-[current]:text-ink"
              >
                {label}
                {id === "lessons" && suggested > 0 && (
                  <span className="num ml-1.5 text-[13px] text-accent">
                    {suggested}
                    <span className="sr-only"> waiting for you</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {current.id === "posts" && <PostsTable />}
      {current.id === "ideas" && <IdeasTable shelves={await getShelves()} />}
      {current.id === "lessons" && <LessonsTable />}
      {current.id === "comments" && <CommentsTable />}
      {current.id === "categories" && (
        <TaxonomyTable key="category" kind="category" />
      )}
      {current.id === "tags" && <TaxonomyTable key="tag" kind="tag" />}
      {current.id === "statistics" && <Statistics user={user} />}
    </>
  );
}
