"use server"

import { CommentStatus } from "@prisma/client";
import { prisma } from "../prisma";
import { requireStaff, requireUser } from "../auth-guards";
import { isRateLimited } from "../rate-limit";
import { refreshNote } from "../data/notes";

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

    try {
        // Build the where clause based on filters
        const where: Record<string, unknown> = {
            ...(status ? { status } : {}),
            ...(searchQuery
                ? {
                    OR: [
                        { content: { contains: searchQuery, mode: "insensitive" } },
                        { author: { name: { contains: searchQuery, mode: "insensitive" } } },
                    ],
                }
                : {}),
        };

        // Get total count for pagination
        const totalComments = await prisma.comment.count({ where });

        // Get paginated comments
        const comments = await prisma.comment.findMany({
            where,
            skip,
            take,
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
                        email: true,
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
    await requireStaff();

    try {
        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new Error("Comment not found");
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
    await requireStaff();

    try {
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
    const { id: userId } = await requireUser();

    try {
        const comment = await prisma.comment.findUnique({
            where: { id: commentId, status: "APPROVED" },
            include: { post: { select: { slug: true } } },
        });

        if (!comment) {
            throw new Error("Comment not found");
        }
        refreshNote(comment.post.slug);

        const existingLike = await prisma.commentLike.findUnique({
            where: {
                commentId_userId: {
                    commentId,
                    userId,
                }
            },
        });

        if (existingLike) {
            await prisma.commentLike.delete({
                where: {
                    commentId_userId: {
                        commentId,
                        userId,
                    }
                },
            });

            return { action: "unliked" };

        } else {
            await prisma.commentLike.create({
                data: {
                    commentId,
                    userId,
                },
            });

            return { action: "liked" };
        }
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

    // Only parse parentId if it exists and is a valid number
    const parentId = parentIdValue ? Number(parentIdValue) : null;

    if (!content || !postId) {
        throw new Error("Missing required fields");
    }
    if (content.length < 1 || content.length > 500) {
        throw new Error("Comment content must be between 1 and 500 characters");
    }
    if (parentId && isNaN(parentId)) {
        throw new Error("Invalid parent comment ID");
    }
    if (isNaN(postId)) {
        throw new Error("Invalid post ID");
    }

    try {
        const post = await prisma.post.findUnique({
            where: { id: postId, published: true },
        });

        if (!post) {
            throw new Error("Post not found");
        }

        let threadId = parentId;
        if (parentId) {
            const parentComment = await prisma.comment.findUnique({
                where: { id: parentId, postId },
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
    const content = String(formData.get("content") ?? "").trim();
    const commentId = Number(formData.get("commentId"));
    if (!content || !commentId) {
        throw new Error("Missing required fields");
    }
    if (content.length < 1 || content.length > 500) {
        throw new Error("Comment content must be between 1 and 500 characters");
    }
    if (isNaN(commentId)) {
        throw new Error("Invalid comment ID");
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