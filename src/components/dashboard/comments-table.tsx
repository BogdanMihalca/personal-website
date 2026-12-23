"use client";

import { useCallback, useState } from "react";
import { CommentStatus } from "@prisma/client";
import { toast } from "sonner";
import {
  deleteComment,
  getAllComments,
  updateCommentStatus,
} from "@/lib/db-actions/comment-actions";
import { formatRelativeTime } from "@/lib/utils";
import { ConfirmDelete, ListFrame, RowMenu, Status, StatusFilter } from "./ui";
import { useList, type PageRequest } from "./use-list";

type Comment = Awaited<ReturnType<typeof getAllComments>>["comments"][number];

const decisions = [
  { to: CommentStatus.APPROVED, label: "Approve", done: "Approved" },
  { to: CommentStatus.REJECTED, label: "Reject", done: "Rejected" },
  { to: CommentStatus.SPAM, label: "Mark as spam", done: "Marked as spam" },
];

export function CommentsTable() {
  const [status, setStatus] = useState("");
  const [deleting, setDeleting] = useState<Comment | null>(null);
  const [busy, setBusy] = useState(false);

  const list = useList<Comment>(
    useCallback(
      async (request: PageRequest) => {
        const { comments, totalComments } = await getAllComments({
          ...request,
          status: (status as CommentStatus) || undefined,
        });
        return { items: comments, total: totalComments };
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

  return (
    <>
      <ListFrame
        list={list}
        noun="comments"
        tools={
          <StatusFilter
            value={status}
            onChange={(value) => {
              setStatus(value);
              list.setPage(1);
            }}
            options={Object.values(CommentStatus)}
          />
        }
      >
        {(comments) => (
          <table className="data">
            <thead className="label">
              <tr>
                <th>Comment</th>
                <th>Author</th>
                <th>Note</th>
                <th>Status</th>
                <th>Likes · Replies</th>
                <th>Written</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {comments.map((comment) => (
                <tr key={comment.id}>
                  <td className="[overflow-wrap:anywhere] whitespace-pre-line lg:max-w-[420px]">
                    {comment.content}
                  </td>
                  <td className="text-body">
                    {comment.author.name ?? "Unknown"}
                  </td>
                  <td className="lg:max-w-[240px]">
                    <a
                      href={`/blog/${comment.post.slug}#comments`}
                      className="text-body underline-offset-4 hover:underline"
                    >
                      {comment.post.title}
                    </a>
                  </td>
                  <td>
                    <Status value={comment.status} />
                  </td>
                  <td
                    className="num text-[13px] text-body"
                    aria-label={`${comment._count.likes} likes, ${comment._count.replies} replies`}
                  >
                    {comment._count.likes} · {comment._count.replies}
                  </td>
                  <td
                    className="label whitespace-nowrap text-muted"
                    title={new Date(comment.createdAt).toLocaleString()}
                  >
                    {formatRelativeTime(
                      new Date(comment.createdAt),
                      new Date()
                    )}
                  </td>
                  <td>
                    <RowMenu
                      name={`the comment by ${comment.author.name ?? "unknown"}`}
                      actions={[
                        ...decisions
                          .filter(({ to }) => to !== comment.status)
                          .map(({ to, label, done }) => ({
                            label,
                            disabled: busy,
                            onSelect: () =>
                              void run(
                                () => updateCommentStatus(comment.id, to),
                                done
                              ),
                          })),
                        {
                          label: "Delete",
                          danger: true,
                          onSelect: () => setDeleting(comment),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ListFrame>

      {deleting && (
        <ConfirmDelete
          title="Delete this comment?"
          text="It goes for good, with its replies and likes."
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => run(() => deleteComment(deleting.id), "Deleted")}
        />
      )}
    </>
  );
}
