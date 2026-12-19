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
 * Likes, shares and comments under a note. This version is part of the cached
 * page, so comments read without JavaScript and appear in search. The buttons
 * take over when the reader gets close.
 */
export function Discussion({
  postId,
  title,
  path,
  engagement,
}: DiscussionProps) {
  const { likes, comments } = engagement;
  const signIn = signInPath(`${path}#comments`);

  return (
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
  );
}
