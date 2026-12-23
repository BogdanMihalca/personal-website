import "server-only";

import { createHmac } from "node:crypto";
import { after } from "next/server";
import { noteTag } from "@/lib/cloudinary";
import { removeUnusedCovers, reportedCovers } from "@/lib/data/covers";
import { learnFrom } from "@/lib/data/lessons";
import { publishedPostWhere, refreshNote, refreshNotes } from "@/lib/data/notes";
import { prisma } from "@/lib/prisma";
import { PostStatus } from "@prisma/client";

function hashViewerIp(ip: string): string {
    const day = new Date().toISOString().slice(0, 10);
    const secret = process.env.AUTH_SECRET || "local-view-salt";
    return createHmac("sha256", secret).update(`${day}:${ip}`).digest("hex").slice(0, 32);
}



export class SlugTakenError extends Error {
    message = "Slug is already in use";
}

async function getDashboardPosts({
    authorId,
    skip = 0,
    take = 10,
    status,
    searchQuery = ""
}: {
    authorId?: string;
    skip?: number;
    take?: number;
    status?: PostStatus;
    searchQuery?: string;
}) {
    const where: Record<string, unknown> = {
        ...(authorId ? { authorId } : {}),
        ...(status ? { status } : {}),
        ...(searchQuery
            ? {
                OR: [
                    { title: { contains: searchQuery, mode: "insensitive" } },
                    { slug: { contains: searchQuery, mode: "insensitive" } },
                ],
            }
            : {}),
    };

    const safeTake = Math.min(100, Math.max(1, Math.trunc(take) || 10));
    const safeSkip = Math.max(0, Math.trunc(skip) || 0);
    const posts = await prisma.post.findMany({
        where,
        skip: safeSkip,
        take: safeTake,
        orderBy: {
            updatedAt: "desc",
        },
        select: {
            id: true,
            title: true,
            slug: true,
            shortDesc: true,
            mainImage: true,
            status: true,
            featured: true,
            createdAt: true,
            updatedAt: true,
            author: { select: { name: true } },
            category: { select: { name: true } },
            _count: {
                select: {
                    views: true,
                    likes: true,
                    comments: true,
                },
            },
        },
    });

    const totalPosts = await prisma.post.count({ where });

    return {
        posts,
        totalPosts,
    };
}

async function updatePostStatus(postId: number, status: PostStatus) {
    try {
        const post = await prisma.post.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new Error("Post not found");
        }

        const updatedPost = await prisma.post.update({
            where: { id: postId },
            data: {
                status,
                published: status === "PUBLISHED",
                publishedAt:
                    status === "PUBLISHED"
                        ? (post.publishedAt ?? new Date())
                        : post.publishedAt,
            },
        });

        refreshNotes(post.slug);
        if (status === PostStatus.PUBLISHED) after(() => learnFrom(postId));
        return updatedPost;
    } catch (error) {
        console.error("Error updating post status:", error);
        throw error;
    }
}

async function deletePost(postId: number) {
    try {
        const post = await prisma.post.findUnique({
            where: { id: postId },
            include: { seo: true, runs: { select: { report: true } } },
        });

        if (!post) {
            throw new Error("Post not found");
        }

        await prisma.$transaction([
            prisma.postSEO.deleteMany({ where: { postId } }),
            prisma.postView.deleteMany({ where: { postId } }),
            prisma.postLike.deleteMany({ where: { postId } }),
            prisma.comment.deleteMany({ where: { postId } }),
            prisma.tagsOnPosts.deleteMany({ where: { postId } }),
            prisma.post.delete({ where: { id: postId } }),
        ]);

        // Only once the note is gone: what another note still uses stays
        const covers = [
            post.mainImage,
            post.seo?.ogImage,
            ...post.runs.flatMap(({ report }) => reportedCovers(report)),
        ];
        after(() => removeUnusedCovers(covers, noteTag(postId)));

        refreshNotes(post.slug);
        return { success: true };
    } catch (error) {
        console.error("Error deleting post:", error);
        throw error;
    }
}


/** One view per visitor, note and day: the hash changes every day. */
async function createPostView(postId: number, { ip, userAgent, referrer }: { ip: string, userAgent: string, referrer?: string }) {
    const ipAddress = hashViewerIp(ip);
    try {
        return await prisma.$transaction(async (tx) => {
            // Two requests at the same moment wait for each other here
            await tx.$executeRaw`SELECT pg_advisory_xact_lock(${postId}::int, hashtext(${ipAddress}))`;
            const [post, counted] = await Promise.all([
                tx.post.findUnique({
                    where: { id: postId, ...publishedPostWhere },
                    select: { id: true },
                }),
                tx.postView.findFirst({
                    where: { postId, ipAddress },
                    select: { id: true },
                }),
            ]);
            if (!post || counted) return null;
            return tx.postView.create({
                data: {
                    postId,
                    ipAddress,
                    userAgent: userAgent.slice(0, 256),
                    referrer: referrer?.slice(0, 500),
                },
            });
        });
    } catch (error) {
        console.error("Error creating post view:", error);
        return null;
    }
}

async function togglePostLike(postId: number, userId: string) {
    try {
        const post = await prisma.post.findUnique({
            where: { id: postId, ...publishedPostWhere },
        });

        if (!post) {
            throw new Error("Post not found");
        }

        const existingLike = await prisma.postLike.findUnique({
            where: {
                postId_userId: {
                    postId,
                    userId,
                }
            },
        });

        if (existingLike) {
            await prisma.postLike.delete({
                where: {
                    postId_userId: {
                        postId,
                        userId,
                    }
                },
            });


        } else {
            await prisma.postLike.create({
                data: {
                    postId,
                    userId,
                },
            });


        }
        refreshNote(post.slug);
    } catch (error) {
        console.error("Error toggling post like:", error);
        throw error;
    }
}

async function incrementShareCount(postId: number) {
    try {
        const post = await prisma.post.findUnique({
            where: { id: postId, ...publishedPostWhere },
        });

        if (!post) {
            throw new Error("Post not found");
        }

        await prisma.post.update({
            where: { id: postId },
            data: {
                shareCount: {
                    increment: 1,
                },
            },
        });

        refreshNote(post.slug);
        return { success: true, count: post.shareCount + 1 };
    } catch (error) {
        console.error("Error incrementing share count:", error);
        throw error;
    }
}


async function createPost({
    title,
    slug,
    content,
    shortDesc,
    mainImage,
    featured,
    status,
    authorId,
    categoryId,
    tags,
    seo,
}: {
    title: string;
    slug: string;
    content: any; //eslint-disable-line @typescript-eslint/no-explicit-any
    shortDesc?: string;
    mainImage?: string;
    featured?: boolean;
    status?: PostStatus;
    authorId: string;
    categoryId?: number;
    tags?: number[];
    seo?: {
        metaTitle?: string;
        metaDesc?: string;
        ogTitle?: string;
        ogDesc?: string;
        ogImage?: string;
        keywords?: string;
        canonicalUrl?: string;
    };
}) {
    try {
        const existingPost = await prisma.post.findUnique({
            where: { slug },
        });

        if (existingPost) {
            throw new SlugTakenError();
        }

        let readingTime = 0;
        if (content) {
            const contentString = JSON.stringify(content);
            const wordCount = contentString.split(/\s+/).length;
            readingTime = Math.ceil(wordCount / 200);
        }

        const isPublished = status === PostStatus.PUBLISHED;

        const post = await prisma.post.create({
            data: {
                title,
                slug,
                content,
                shortDesc,
                mainImage,
                featured: featured || false,
                status: status || PostStatus.DRAFT,
                published: isPublished,
                publishedAt: isPublished ? new Date() : null,
                readingTime,
                authorId,
                categoryId,
            },
        });

        // Add tags if provided
        if (tags && tags.length > 0) {
            await Promise.all(
                tags.map((tagId) =>
                    prisma.tagsOnPosts.create({
                        data: {
                            postId: post.id,
                            tagId,
                        },
                    })
                )
            );
        }

        if (seo) {
            await prisma.postSEO.create({
                data: {
                    postId: post.id,
                    metaTitle: seo.metaTitle,
                    metaDesc: seo.metaDesc,
                    ogTitle: seo.ogTitle,
                    ogDesc: seo.ogDesc,
                    ogImage: seo.ogImage,
                    keywords: seo.keywords,
                    canonicalUrl: seo.canonicalUrl,
                },
            });
        }

        // Nobody can see a draft, so the public pages stay cached
        if (isPublished) refreshNotes(post.slug);
        return post;
    } catch (error) {
        console.error("Error creating post:", error);
        throw error;
    }
}

async function getPostById(postId: number) {
    try {
        const post = await prisma.post.findUnique({
            where: {
                id: postId
            },
            include: {
                author: true,
                category: true,
                tags: {
                    select: {
                        tagId: true,
                        tag: true
                    }
                },
                seo: true
            }
        });

        return post;
    } catch (error) {
        console.error("Error fetching post by ID:", error);
        throw error;
    }
}

async function updatePost({
    id,
    title,
    slug,
    content,
    shortDesc,
    mainImage,
    featured,
    status,
    categoryId,
    tags
}: {
    id: number;
    title: string;
    slug: string;
    content: string;
    shortDesc?: string;
    mainImage?: string;
    featured: boolean;
    status: PostStatus;
    categoryId?: number | null;
    tags?: number[];
}) {
    try {
        // Check if slug is already in use by another post
        const existingPost = await prisma.post.findFirst({
            where: {
                slug,
                id: { not: id }
            }
        });

        if (existingPost) {
            throw new SlugTakenError();
        }

        // Calculate reading time
        let readingTime = 0;
        if (content) {
            const contentString = content;
            const wordCount = contentString.split(/\s+/).length;
            readingTime = Math.ceil(wordCount / 200);
        }

        // Get the current post to check publish status
        const currentPost = await prisma.post.findUnique({
            where: { id }
        });

        // Update the post
        const updatedPost = await prisma.post.update({
            where: { id },
            data: {
                title,
                slug,
                content: content ? JSON.parse(content) : undefined,
                shortDesc,
                mainImage,
                featured,
                status,
                readingTime,
                published: status === PostStatus.PUBLISHED,
                publishedAt: status === PostStatus.PUBLISHED && !currentPost?.publishedAt ? new Date() : currentPost?.publishedAt,
                categoryId,
                tags: tags ? {
                    deleteMany: {},
                    create: tags.map(tagId => ({
                        tag: {
                            connect: { id: tagId }
                        }
                    }))
                } : undefined
            },
        });

        refreshNotes(currentPost?.slug, updatedPost.slug);
        if (status === PostStatus.PUBLISHED) after(() => learnFrom(id));
        return updatedPost;
    } catch (error) {
        console.error("Error updating post:", error);
        throw error;
    }
}

export {
    getDashboardPosts,
    updatePostStatus,
    deletePost,
    createPostView,
    togglePostLike,
    incrementShareCount,
    createPost,
    getPostById,
    updatePost
}