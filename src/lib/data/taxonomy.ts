import "server-only";

import { prisma } from "@/lib/prisma";

export async function getAllCategories({
    skip = 0,
    take = 10,
    searchQuery = "",
    returnAll = false,
}: {
    skip?: number;
    take?: number;
    searchQuery?: string;
    returnAll?: boolean;
} = {}) {
    try {
        // Build the where clause based on filters
        const where: Record<string, unknown> = {
            ...(searchQuery
                ? {
                    OR: [
                        { name: { contains: searchQuery, mode: "insensitive" } },
                        { slug: { contains: searchQuery, mode: "insensitive" } },
                        { description: { contains: searchQuery, mode: "insensitive" } },
                    ],
                }
                : {}),
        };

        // Get total count for pagination
        const totalCategories = await prisma.category.count({ where });

        // If returnAll is true, fetch all categories without pagination
        if (returnAll) {
            const categories = await prisma.category.findMany({
                where,
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    description: true,
                    image: true,
                    _count: {
                        select: {
                            posts: true,
                        },
                    },
                },
                orderBy: {
                    name: 'asc',
                },
            });

            return { categories, totalCategories };
        }

        // Get paginated categories
        const safeTake = Math.min(100, Math.max(1, Math.trunc(take) || 10));
        const safeSkip = Math.max(0, Math.trunc(skip) || 0);
        const categories = await prisma.category.findMany({
            where,
            skip: safeSkip,
            take: safeTake,
            select: {
                id: true,
                name: true,
                slug: true,
                description: true,
                image: true,
                _count: {
                    select: {
                        posts: true,
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        });

        return { categories, totalCategories };
    } catch (error) {
        console.error('Error fetching categories:', error);
        throw error;
    }
}


export async function getCategoryBySlug(slug: string) {
    const category = await prisma.category.findUnique({
        where: {
            slug,
        },
    });
    if (!category) return null;
    return {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description || "",
    };
}

export async function getAllTags({
    skip = 0,
    take = 10,
    searchQuery = "",
    returnAll = false,
}: {
    skip?: number;
    take?: number;
    searchQuery?: string;
    returnAll?: boolean;
} = {}) {
    try {
        // Build the where clause based on filters
        const where: Record<string, unknown> = {
            ...(searchQuery
                ? {
                    OR: [
                        { name: { contains: searchQuery, mode: "insensitive" } },
                        { slug: { contains: searchQuery, mode: "insensitive" } },
                    ],
                }
                : {}),
        };

        // Get total count for pagination
        const totalTags = await prisma.tag.count({ where });

        // If returnAll is true, return all tags without pagination
        if (returnAll) {
            const allTags = await prisma.tag.findMany({
                where,
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    _count: {
                        select: {
                            posts: true,
                        },
                    },
                },
                orderBy: {
                    name: 'asc',
                },
            })

            return { tags: allTags, totalTags }
        }

        // Get paginated tags
        const safeTake = Math.min(100, Math.max(1, Math.trunc(take) || 10));
        const safeSkip = Math.max(0, Math.trunc(skip) || 0);
        const tags = await prisma.tag.findMany({
            where,
            skip: safeSkip,
            take: safeTake,
            select: {
                id: true,
                name: true,
                slug: true,
                _count: {
                    select: {
                        posts: true,
                    },
                },
            },
            orderBy: {
                name: 'asc',
            },
        })

        return { tags, totalTags }
    } catch (error) {
        console.error('Error fetching tags:', error)
        throw error
    }
}
