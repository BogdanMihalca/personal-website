"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { PostStatus } from "@prisma/client";
import { toast } from "sonner";
import {
  deletePost,
  getDashboardPosts,
  updatePostStatus,
} from "@/lib/db-actions/post-actions";
import { shareToSocial } from "./share";
import {
  ConfirmDelete,
  ListFrame,
  RowMenu,
  Status,
  StatusFilter,
  type Action,
} from "./ui";
import { useList, type PageRequest } from "./use-list";

type Post = Awaited<ReturnType<typeof getDashboardPosts>>["posts"][number];

const date = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function PostsTable() {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [deleting, setDeleting] = useState<Post | null>(null);
  const [busy, setBusy] = useState(false);

  const list = useList<Post>(
    useCallback(
      async (request: PageRequest) => {
        // The server limits authors and editors to their own posts
        const { posts, totalPosts } = await getDashboardPosts({
          ...request,
          status: (status as PostStatus) || undefined,
        });
        return { items: posts, total: totalPosts };
      },
      [status]
    )
  );

  async function run(task: () => Promise<unknown>, done: string) {
    setBusy(true);
    const id = toast.loading("One moment…");
    try {
      await task();
      toast.success(done, { id });
      list.reload();
    } catch {
      toast.error("That didn't work. Try again.", { id });
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  }

  const changes: { to: PostStatus; label: string; done: string }[] = [
    { to: PostStatus.PUBLISHED, label: "Publish", done: "Published" },
    { to: PostStatus.DRAFT, label: "Turn into draft", done: "Now a draft" },
    { to: PostStatus.ARCHIVED, label: "Archive", done: "Archived" },
  ];

  const actions = (post: Post): Action[] => [
    {
      label: "Edit",
      onSelect: () => router.push(`/blog/dashboard/edit/${post.id}`),
    },
    ...(post.status === PostStatus.PUBLISHED
      ? [
          { label: "View", href: `/blog/${post.slug}` },
          {
            label: "Share to social media",
            onSelect: () =>
              void shareToSocial({
                title: post.title,
                slug: post.slug,
                summary: post.shortDesc ?? undefined,
                image: post.mainImage ?? undefined,
              }),
          },
        ]
      : []),
    ...changes
      .filter(({ to }) => to !== post.status)
      .map(({ to, label, done }) => ({
        label,
        disabled: busy,
        onSelect: () => void run(() => updatePostStatus(post.id, to), done),
      })),
    { label: "Delete", danger: true, onSelect: () => setDeleting(post) },
  ];

  return (
    <>
      <ListFrame
        list={list}
        noun="notes"
        tools={
          <>
            <StatusFilter
              value={status}
              onChange={(value) => {
                setStatus(value);
                list.setPage(1);
              }}
              options={Object.values(PostStatus)}
            />
            <Link
              href="/blog/dashboard/create"
              className="chip border-ink bg-ink text-page"
            >
              New note
            </Link>
          </>
        }
      >
        {(posts) => (
          <table className="data">
            <thead className="label">
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Status</th>
                <th>Views · Likes · Comments</th>
                <th>Updated</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className="lg:max-w-[420px]">
                    <Link
                      href={`/blog/dashboard/edit/${post.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {post.title}
                    </Link>
                    {post.featured && (
                      <span className="label ml-2 text-accent">Featured</span>
                    )}
                  </td>
                  <td className="text-body">{post.author.name ?? "Unknown"}</td>
                  <td className="text-body">{post.category?.name ?? "None"}</td>
                  <td>
                    <Status value={post.status} />
                  </td>
                  <td
                    className="num text-[13px] text-body"
                    aria-label={`${post._count.views} views, ${post._count.likes} likes, ${post._count.comments} comments`}
                  >
                    {post._count.views} · {post._count.likes} ·{" "}
                    {post._count.comments}
                  </td>
                  <td
                    className="label whitespace-nowrap text-muted"
                    title={`Created ${date.format(new Date(post.createdAt))}`}
                  >
                    {date.format(new Date(post.updatedAt))}
                  </td>
                  <td>
                    <RowMenu name={post.title} actions={actions(post)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ListFrame>

      {deleting && (
        <ConfirmDelete
          title="Delete this note?"
          text={`“${deleting.title}” goes for good, with its cover, comments, likes and views.`}
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => run(() => deletePost(deleting.id), "Deleted")}
        />
      )}
    </>
  );
}
