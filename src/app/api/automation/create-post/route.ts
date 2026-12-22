import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { PostStatus } from '@prisma/client';
import { createPost } from '@/lib/data/posts';
import { getCategoryBySlug } from '@/lib/data/taxonomy';
import { isAuthorized } from '@/lib/auth-guards';
import { clientIp, isRateLimited, tooManyRequests } from '@/lib/rate-limit';

const safeHttpsUrl = z
    .string()
    .url()
    .refine((value) => {
        try {
            return new URL(value).protocol === 'https:';
        } catch {
            return false;
        }
    }, 'Must be an https URL');

const createPostBodySchema = z.object({
    title: z.string().trim().min(1).max(200),
    slug: z
        .string()
        .trim()
        .min(1)
        .max(200)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format'),
    content: z.unknown().refine((val) => val !== undefined && val !== null && val !== '', 'Content is required'),
    shortDesc: z.string().max(1000).optional(),
    mainImage: safeHttpsUrl.optional(),
    featured: z.boolean().optional(),
    categorySlug: z.string().trim().max(120).optional(),
    tags: z.union([z.array(z.string().trim().min(1).max(60)).max(20), z.array(z.number().int().positive()).max(20)]).optional(),
    seo: z
        .object({
            metaTitle: z.string().max(200).optional(),
            metaDesc: z.string().max(500).optional(),
            ogTitle: z.string().max(200).optional(),
            ogDesc: z.string().max(500).optional(),
            ogImage: safeHttpsUrl.optional(),
            keywords: z.string().max(500).optional(),
            canonicalUrl: safeHttpsUrl.optional(),
        })
        .optional(),
});

export async function POST(request: NextRequest) {
    try {
        if (isRateLimited(`automation:create:${clientIp(request.headers)}`, 20, 60_000)) {
            return tooManyRequests();
        }
        if (!await isAuthorized(request)) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const raw = await request.json().catch(() => null);
        const parsed = createPostBodySchema.safeParse(raw);
        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Invalid post payload' },
                { status: 400 }
            );
        }
        const body = parsed.data;

        const existingPost = await prisma.post.findUnique({
            where: { slug: body.slug }
        });

        if (existingPost) {
            return NextResponse.json(
                { error: 'Slug already exists' },
                { status: 409 }
            );
        }

        const authorId = process.env.AUTOMATED_AUTHOR_ID;
        if (!authorId) {
            console.error('AUTOMATED_AUTHOR_ID is not configured');
            return NextResponse.json(
                { error: 'Server misconfiguration' },
                { status: 500 }
            );
        }

        let categoryId = undefined;
        if (body.categorySlug) {
            const category = await getCategoryBySlug(body.categorySlug);
            if (category) {
                categoryId = category.id;
            }
        }

        let tagIds: number[] = [];
        if (body.tags && body.tags.length > 0) {
            if (typeof body.tags[0] === 'string') {
                for (const tagName of body.tags as string[]) {
                    const tag = await prisma.tag.upsert({
                        where: { name: tagName },
                        update: {},
                        create: {
                            name: tagName,
                            slug: tagName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
                        }
                    });
                    tagIds.push(tag.id);
                }
            } else {
                tagIds = body.tags as number[];
            }
        }

        const post = await createPost({
            title: body.title,
            slug: body.slug,
            content: body.content,
            shortDesc: body.shortDesc,
            mainImage: body.mainImage,
            featured: body.featured || false,
            // Automated posts always wait for human review as drafts
            status: PostStatus.DRAFT,
            authorId,
            categoryId,
            tags: tagIds.length > 0 ? tagIds : undefined,
            seo: body.seo,
        });

        return NextResponse.json({
            success: true,
            message: 'Post created successfully',
            post: {
                id: post.id,
                title: post.title,
                slug: post.slug,
                published: post.published,
                publishedAt: post.publishedAt
            }
        }, { status: 201 });

    } catch (error) {
        console.error('Error creating post:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
