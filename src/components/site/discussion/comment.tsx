import type { ReactNode } from "react";
import type { NoteComment } from "@/lib/data/engagement";
import { formatDate } from "@/lib/format-date";

interface CommentProps {
  comment: NoteComment;
  /** Replaces the text, for example while editing */
  body?: ReactNode;
  /** Buttons and replies under the text */
  children?: ReactNode;
}

/** One comment. Initials, not profile pictures: those load from other sites. */
export function Comment({ comment, body, children }: CommentProps) {
  const initials = comment.author
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <article className="flex gap-3.5 border-t border-line py-5">
      <span
        aria-hidden
        className="label grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted"
      >
        {initials}
      </span>
      <div className="min-w-0 grow">
        <p className="flex flex-wrap items-baseline gap-x-3 text-[15px]">
          <b className="font-semibold">{comment.author}</b>
          <time dateTime={comment.date} className="label text-muted">
            {formatDate(new Date(comment.date))}
          </time>
        </p>
        {body ?? (
          <p className="mt-1 text-base [overflow-wrap:anywhere] whitespace-pre-line text-body">
            {comment.content}
          </p>
        )}
        {children}
      </div>
    </article>
  );
}
