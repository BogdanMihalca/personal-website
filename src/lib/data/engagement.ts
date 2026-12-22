import "server-only";

import { prisma } from "@/lib/prisma";
import { publishedPostWhere } from "./notes";

const commentFields = {
  id: true,
  content: true,
  createdAt: true,
  authorId: true,
  author: { select: { name: true } },
  _count: { select: { likes: true } },
};

/** Counts and approved comments of one note. Never includes emails or raw user IDs. */
export async function getEngagement(postId: number, viewerId?: string) {
  const [post, comments] = await Promise.all([
    prisma.post.findUnique({
      where: { id: postId, ...publishedPostWhere },
      select: {
        shareCount: true,
        _count: { select: { views: true, likes: true } },
      },
    }),
    prisma.comment.findMany({
      where: { postId, status: "APPROVED", parentId: null },
      orderBy: { createdAt: "desc" },
      select: {
        ...commentFields,
        replies: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "asc" },
          select: commentFields,
        },
      },
    }),
  ]);
  if (!post) return null;

  type Row = Omit<(typeof comments)[number], "replies">;
  const toComment = (row: Row) => ({
    id: row.id,
    content: row.content,
    date: row.createdAt.toISOString(),
    isOwn: !!viewerId && viewerId === row.authorId,
    author: row.author.name ?? "Someone",
    likes: row._count.likes,
  });

  return {
    views: post._count.views,
    likes: post._count.likes,
    shares: post.shareCount,
    comments: comments.map(({ replies, ...row }) => ({
      ...toComment(row),
      replies: replies.map(toComment),
    })),
  };
}

export type Engagement = NonNullable<Awaited<ReturnType<typeof getEngagement>>>;
export type NoteComment = Omit<Engagement["comments"][number], "replies">;

/** What the signed-in reader liked on this note. */
export async function getReaderLikes(postId: number, userId: string) {
  const [post, comments] = await Promise.all([
    prisma.postLike.findUnique({
      where: { postId_userId: { postId, userId } },
      select: { id: true },
    }),
    prisma.commentLike.findMany({
      where: { userId, comment: { postId } },
      select: { commentId: true },
    }),
  ]);
  return {
    note: post !== null,
    comments: comments.map(({ commentId }) => commentId),
  };
}

export interface Reader {
  id: string;
  name: string;
  likes: Awaited<ReturnType<typeof getReaderLikes>>;
}
