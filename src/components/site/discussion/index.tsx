import type { Engagement } from "@/lib/data/engagement";
import { signInPath } from "@/lib/utils";
import { Comment } from "./comment";
import { DiscussionLoader } from "./loader";

interface DiscussionProps {
  postId: number;
  title: string;
  path: string;
  engagement: Engagement;
}

/**
 * Likes and comments under a note, folded into one control. This
 * version is part of the cached page, so comments read without JavaScript and
 * appear in search. The live version loads when the panel opens.
 */
export function Discussion({
  postId,
  title,
  path,
  engagement,
}: DiscussionProps) {
  const { likes, comments } = engagement;
  const signIn = signInPath(`${path}#comments`);
  const total = comments.reduce(
    (sum, { replies }) => sum + 1 + replies.length,
    0
  );
  const counts = [
    total > 0 && `${total} ${total === 1 ? "comment" : "comments"}`,
    likes > 0 && `${likes} ${likes === 1 ? "like" : "likes"}`,
  ].filter(Boolean);

  return (
    <details className="discuss">
      <summary className="chip">
        {counts.length > 0 ? "Comments and likes" : "Leave a comment or a like"}
        {counts.length > 0 && (
          <span className="num text-[12px] text-muted">
            {counts.join(" · ")}
          </span>
        )}
      </summary>
      <div className="discuss-panel">
        <DiscussionLoader
          postId={postId}
          title={title}
          path={path}
          initial={engagement}
        >
          <div className="flex flex-wrap gap-2">
            <a href={signIn} rel="nofollow" className="chip">
              Like
              {likes > 0 && (
                <span className="num text-[12px] text-muted">{likes}</span>
              )}
            </a>
          </div>
          <h2 className="mt-10 mb-4 text-[22px] leading-tight font-semibold tracking-[-0.02em]">
            Comments
          </h2>
          <p className="mb-5 text-base text-body">
            {comments.length === 0 && "No comments yet. "}
            <a href={signIn} rel="nofollow" className="text-link text-base">
              Sign in to write one
            </a>
          </p>
          {comments.map((comment) => (
            <Comment key={comment.id} comment={comment}>
              {comment.replies.length > 0 && (
                <div className="mt-4">
                  {comment.replies.map((reply) => (
                    <Comment key={reply.id} comment={reply} />
                  ))}
                </div>
              )}
            </Comment>
          ))}
        </DiscussionLoader>
      </div>
    </details>
  );
}
