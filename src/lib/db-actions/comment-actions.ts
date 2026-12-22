"use server"

import { CommentStatus, UserRole } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../prisma";
import { requirePostAccess, requireStaff, requireUser } from "../auth-guards";
import { isRateLimited } from "../rate-limit";
import { publishedPostWhere, refreshNote } from "../data/notes";

const idSchema = z.number().int().positive().max(2_147_483_647);
const commentStatusSchema = z.nativeEnum(CommentStatus);

async function getAllComments({
    skip = 0,
    take = 10,
    status,
    searchQuery = ""
}: {
    skip?: number;
    take?: number;
    status?: CommentStatus;
    searchQuery?: string;
} = {}) {
    await requireStaff();
    const safeTake = Math.min(100, Math.max(1, Math.trunc(take) || 10));
    const safeSkip = Math.max(0, Math.trunc(skip) || 0);

    try {
        // Build the where clause based on filters
        const where: Record<string, unknown> = {
            ...(status && commentStatusSchema.safeParse(status).success ? { status } : {}),
            ...(searchQuery
                ? {
                    OR: [
                        { content: { contains: searchQuery.slice(0, 100), mode: "insensitive" } },
                        { author: { name: { contains: searchQuery.slice(0, 100), mode: "insensitive" } } },
                    ],
                }
                : {}),
        };

        // Get total count for pagination
        const totalComments = await prisma.comment.count({ where });

        // Get paginated comments (never expose commenter emails to staff views)
        const comments = await prisma.comment.findMany({
            where,
            skip: safeSkip,
            take: safeTake,
            select: {
                id: true,
                content: true,
                status: true,
                createdAt: true,
                updatedAt: true,
                authorId: true,
                postId: true,
                parentId: true,
                author: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                    },
                },
                post: {
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                    },
                },
                _count: {
                    select: {
                        likes: true,
                        replies: {
                            where: {
                                parentId: {
                                    not: null,
                                },
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return { comments, totalComments };
    } catch (error) {
        console.error("Error getting all comments:", error);
        throw error;
    }
}

export async function updateCommentStatus(commentId: number, status: CommentStatus) {
    idSchema.parse(commentId);
    commentStatusSchema.parse(status);
    const user = await requireStaff();

    try {
        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new Error("Comment not found");
        }
        if (user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR) {
            await requirePostAccess(comment.postId);
        }

        const updatedComment = await prisma.comment.update({
            where: { id: commentId },
            data: {
                status,
            },
            include: { post: { select: { slug: true } } },
        });
        refreshNote(updatedComment.post.slug);

        return updatedComment;
    } catch (error) {
        console.error("Error updating comment status to %s:", status, error);
        throw error;
    }
}

async function deleteComment(commentId: number) {
    idSchema.parse(commentId);
    const user = await requireStaff();

    try {
        const existing = await prisma.comment.findUnique({
            where: { id: commentId },
            select: { postId: true },
        });
        if (!existing) {
            throw new Error("Comment not found");
        }
        if (user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR) {
            await requirePostAccess(existing.postId);
        }
        // Replies first: once their parent is gone they can't be found.
        // Likes go with their comment (onDelete: Cascade).
        const [, deletedComment] = await prisma.$transaction([
            prisma.comment.deleteMany({ where: { parentId: commentId } }),
            prisma.comment.delete({
                where: { id: commentId },
                include: { post: { select: { slug: true } } },
            }),
        ]);
        refreshNote(deletedComment.post.slug);

        return deletedComment;
    } catch (error) {
        console.error("Error deleting comment:", error);
        throw error;
    }
}

async function toggleCommentLike(commentId: number) {
    idSchema.parse(commentId);
    const { id: userId } = await requireUser();
    if (isRateLimited(`comment-like:${userId}`, 30, 60_000)) {
        throw new Error("Too many requests");
    }

    try {
        const comment = await prisma.comment.findFirst({
            where: { id: commentId, status: "APPROVED", post: publishedPostWhere },
            include: { post: { select: { slug: true } } },
        });

        if (!comment) {
            throw new Error("Comment not found");
        }

        const existingLike = await prisma.commentLike.findUnique({
            where: {
                commentId_userId: {
                    commentId,
                    userId,
                }
            },
        });

        let action: "liked" | "unliked";
        if (existingLike) {
            await prisma.commentLike.delete({
                where: {
                    commentId_userId: {
                        commentId,
                        userId,
                    }
                },
            });
            action = "unliked";
        } else {
            await prisma.commentLike.create({
                data: {
                    commentId,
                    userId,
                },
            });
            action = "liked";
        }
        refreshNote(comment.post.slug);
        return { action };
    } catch (error) {
        console.error("Error toggling comment like:", error);
        throw error;
    }
}

async function createComment(formData: FormData) {
    const { id: userId } = await requireUser();
    if (isRateLimited(`comment:${userId}`, 10, 60_000)) {
        throw new Error("Too many comments, please wait a minute");
    }
    const content = String(formData.get("content") ?? "").trim();
    const postId = Number(formData.get("postId"));
    const parentIdValue = formData.get("parentId");
    const parentId = parentIdValue ? Number(parentIdValue) : null;

    if (!content || !idSchema.safeParse(postId).success) {
        throw new Error("Invalid post ID or missing content");
    }
    if (content.length < 1 || content.length > 500) {
        throw new Error("Comment content must be between 1 and 500 characters");
    }
    if (parentId !== null && !idSchema.safeParse(parentId).success) {
        throw new Error("Invalid parent comment ID");
    }

    try {
        const post = await prisma.post.findUnique({
            where: { id: postId, ...publishedPostWhere },
        });

        if (!post) {
            throw new Error("Post not found");
        }

        let threadId = parentId;
        if (parentId) {
            const parentComment = await prisma.comment.findFirst({
                where: { id: parentId, postId, status: "APPROVED" },
            });

            if (!parentComment) {
                throw new Error("Parent comment not found");
            }
            // The page shows one level of replies
            threadId = parentComment.parentId ?? parentComment.id;
        }

        const newComment = await prisma.comment.create({
            data: {
                content,
                postId,
                authorId: userId,
                parentId: threadId,
                status: "APPROVED", // Auto-approve for now, in production you might want "PENDING"
            },
            include: {
                author: { select: { id: true, name: true, image: true } },
                _count: {
                    select: {
                        likes: true,
                    },
                },
            },
        });

        refreshNote(post.slug);
        return newComment;
    } catch (error) {
        console.error("Error creating comment:", error);
        throw error;
    }
}

async function editComment(formData: FormData) {
    const { id: userId } = await requireUser();
    if (isRateLimited(`comment-edit:${userId}`, 15, 60_000)) {
        throw new Error("Too many edits, please wait a minute");
    }
    const content = String(formData.get("content") ?? "").trim();
    const commentId = Number(formData.get("commentId"));
    if (!content || !idSchema.safeParse(commentId).success) {
        throw new Error("Missing required fields");
    }
    if (content.length < 1 || content.length > 500) {
        throw new Error("Comment content must be between 1 and 500 characters");
    }
    try {
        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
        });
        if (!comment) {
            throw new Error("Comment not found");
        }
        if (comment.authorId !== userId) {
            throw new Error("You are not authorized to edit this comment");
        }
        const updatedComment = await prisma.comment.update({
            where: { id: commentId },
            data: {
                content,
            },
            include: { post: { select: { slug: true } } },
        });
        refreshNote(updatedComment.post.slug);
        return updatedComment;
    } catch (error) {
        console.error("Error editing comment:", error);
        throw error;
    }
}


async function deleteCommentByAuthor(commentId: number) {
    idSchema.parse(commentId);
    const { id: authorId } = await requireUser();

    try {
        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
        });
        if (!comment) {
            throw new Error("Comment not found");
        }
        if (comment.authorId !== authorId) {
            throw new Error("You are not authorized to delete this comment");
        }
        const [, deleted] = await prisma.$transaction([
            prisma.comment.deleteMany({ where: { parentId: commentId } }),
            prisma.comment.delete({
                where: { id: commentId },
                include: { post: { select: { slug: true } } },
            }),
        ]);
        refreshNote(deleted.post.slug);
        return { success: true };

    } catch (error) {
        console.error("Error deleting comment by author:", error);
        throw error;
    }
}



export {
    getAllComments,
    deleteComment,
    toggleCommentLike,
    createComment,
    editComment,
    deleteCommentByAuthor,
};