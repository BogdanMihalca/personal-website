"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Engagement, NoteComment, Reader } from "@/lib/data/engagement";
import {
  createComment,
  deleteCommentByAuthor,
  editComment,
  toggleCommentLike,
} from "@/lib/db-actions/comment-actions";
import {
  incrementShareCount,
  togglePostLike,
} from "@/lib/db-actions/post-actions";
import { signOutHere } from "@/lib/db-actions/session-actions";
import { signInPath } from "@/lib/utils";
import { Comment } from "./comment";
import type { LiveDiscussionProps } from "./loader";

/** A number only when there is something to count. */
const Count = ({ value }: { value: number }) =>
  value > 0 ? (
    <span className="num text-[12px] text-muted">{value}</span>
  ) : null;

export function LiveDiscussion({
  postId,
  title,
  path,
  initial,
}: LiveDiscussionProps) {
  const [data, setData] = useState<Engagement>(initial);
  // undefined while we don't know yet, null when signed out
  const [reader, setReader] = useState<Reader | null>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const [replying, setReplying] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const signIn = signInPath(`${path}#comments`);

  const load = useCallback(async () => {
    const response = await fetch(`/api/blogposts/engagement?postId=${postId}`);
    if (!response.ok) throw new Error(String(response.status));
    const { reader, ...engagement } = (await response.json()) as Engagement & {
      reader: Reader | null;
    };
    setData(engagement);
    setReader(reader);
  }, [postId]);

  useEffect(() => {
    load().catch(() => setReader(null));
  }, [load]);

  /** Runs a change, then shows what the server has. True when it worked. */
  async function change(action: () => Promise<unknown>) {
    if (reader === null) {
      window.location.assign(signIn);
      return false;
    }
    setBusy(true);
    setMessage("");
    try {
      await action();
      await load();
      return true;
    } catch {
      setMessage("That didn't go through. Try again in a minute.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const url = window.location.origin + path;
    setMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied.");
      }
    } catch (error) {
      // Closing the share sheet is not a problem worth a message
      if ((error as Error).name !== "AbortError") {
        setMessage("Couldn't share it from this browser.");
      }
      return;
    }
    const counted = await incrementShareCount(postId).catch(() => null);
    if (counted) setData((now) => ({ ...now, shares: counted.count }));
  }

  const submit =
    (send: (data: FormData) => Promise<unknown>, done?: () => void) =>
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
      const fields = new FormData(form);
      if (await change(() => send(fields))) {
        form.reset();
        done?.();
      }
    };

  const total = data.comments.reduce(
    (sum, { replies }) => sum + 1 + replies.length,
    0
  );

  const renderComment = (
    comment: NoteComment & { replies?: NoteComment[] }
  ) => {
    const { id, replies } = comment;
    const own = reader?.id === comment.authorId;
    const liked = !!reader?.likes.comments.includes(id);
    const action =
      "inline-flex min-h-[24px] cursor-pointer items-center gap-1.5 underline-offset-4 hover:underline disabled:opacity-60";

    return (
      <Comment
        key={id}
        comment={comment}
        body={
          editing === id ? (
            <CommentForm
              name="Edit your comment"
              button="Save"
              hidden={{ commentId: id }}
              text={comment.content}
              busy={busy}
              onSubmit={submit(editComment, () => setEditing(null))}
              onCancel={() => setEditing(null)}
            />
          ) : undefined
        }
      >
        {editing !== id && (
          <div className="mt-2 flex flex-wrap gap-x-4 text-[14px] text-muted">
            <button
              type="button"
              className={`${action} ${liked ? "text-accent" : ""}`}
              aria-pressed={liked}
              aria-label={`Like ${comment.author}'s comment`}
              disabled={busy}
              onClick={() => change(() => toggleCommentLike(id))}
            >
              {liked ? "Liked" : "Like"}
              <Count value={comment.likes} />
            </button>
            {replies && (
              <button
                type="button"
                className={action}
                aria-label={`Reply to ${comment.author}`}
                onClick={() =>
                  reader === null
                    ? window.location.assign(signIn)
                    : setReplying(replying === id ? null : id)
                }
              >
                Reply
              </button>
            )}
            {own && (
              <>
                <button
                  type="button"
                  className={action}
                  onClick={() => setEditing(id)}
                >
                  Edit
                </button>
                {deleting === id ? (
                  <button
                    type="button"
                    autoFocus
                    className={`${action} font-semibold text-ink`}
                    disabled={busy}
                    onBlur={() => setDeleting(null)}
                    onClick={() => change(() => deleteCommentByAuthor(id))}
                  >
                    {replies?.length
                      ? "Delete it and its replies?"
                      : "Really delete?"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={action}
                    onClick={() => setDeleting(id)}
                  >
                    Delete
                  </button>
                )}
              </>
            )}
          </div>
        )}
        {replying === id && (
          <CommentForm
            name={`Reply to ${comment.author}`}
            button="Reply"
            hidden={{ postId, parentId: id }}
            busy={busy}
            onSubmit={submit(createComment, () => setReplying(null))}
            onCancel={() => setReplying(null)}
          />
        )}
        {!!replies?.length && (
          <div className="mt-4">{replies.map(renderComment)}</div>
        )}
      </Comment>
    );
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="chip aria-pressed:border-accent aria-pressed:text-accent disabled:opacity-60"
          aria-pressed={!!reader?.likes.note}
          disabled={busy}
          onClick={() => change(() => togglePostLike(postId))}
        >
          {reader?.likes.note ? "Liked" : "Like"}
          <Count value={data.likes} />
        </button>
        <button type="button" className="chip" onClick={share}>
          Share
          <Count value={data.shares} />
        </button>
        <p role="status" className="text-[15px] text-body">
          {message}
        </p>
      </div>

      <h2 className="mt-10 mb-4 flex items-baseline gap-2 text-[22px] leading-tight font-semibold tracking-[-0.02em]">
        Comments
        {total > 0 && (
          <span className="num text-[13px] font-normal text-muted">
            {total}
          </span>
        )}
      </h2>

      {reader ? (
        <>
          <CommentForm
            name="Your comment"
            button="Post comment"
            hidden={{ postId }}
            busy={busy}
            onSubmit={submit(createComment)}
          />
          <p className="mt-3 mb-5 text-[14px] text-muted">
            Writing as {reader.name}.{" "}
            <button
              type="button"
              className="cursor-pointer underline underline-offset-4"
              disabled={busy}
              onClick={() => change(signOutHere)}
            >
              Sign out
            </button>
          </p>
        </>
      ) : (
        <p className="mb-5 text-base text-body">
          {total === 0 && "No comments yet. "}
          <a href={signIn} rel="nofollow" className="text-link text-base">
            Sign in to write one
          </a>
        </p>
      )}

      {data.comments.map(renderComment)}
    </>
  );
}

interface CommentFormProps {
  name: string;
  button: string;
  hidden: Record<string, number>;
  text?: string;
  busy: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel?: () => void;
}

function CommentForm({
  name,
  button,
  hidden,
  text,
  busy,
  onSubmit,
  onCancel,
}: CommentFormProps) {
  return (
    <form onSubmit={onSubmit} className="mt-3">
      {Object.entries(hidden).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <textarea
        name="content"
        required
        maxLength={500}
        rows={3}
        defaultValue={text}
        autoFocus={!!onCancel}
        aria-label={name}
        placeholder={name}
        className="input w-full resize-y py-2.5 text-base leading-normal"
      />
      <div className="mt-2 flex gap-2">
        <button type="submit" className="chip border-ink" disabled={busy}>
          {button}
        </button>
        {onCancel && (
          <button type="button" className="chip" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
