"use server";

import { prisma } from "../prisma";
import { requirePostAccess } from "../auth-guards";
import { refreshNotes } from "../data/notes";
import type { SEOData } from "@/lib/types/form-types";


export async function upsertSEOData(postId: number, seoData: SEOData) {
    await requirePostAccess(postId);

    try {
        const result = await prisma.postSEO.upsert({
            where: { postId },
            update: {
                metaTitle: seoData.metaTitle || null,
                metaDesc: seoData.metaDesc || null,
                ogTitle: seoData.ogTitle || null,
                ogDesc: seoData.ogDesc || null,
                ogImage: seoData.ogImage || null,
                keywords: seoData.keywords || null,
                canonicalUrl: seoData.canonicalUrl || null,
            },
            create: {
                postId,
                metaTitle: seoData.metaTitle || null,
                metaDesc: seoData.metaDesc || null,
                ogTitle: seoData.ogTitle || null,
                ogDesc: seoData.ogDesc || null,
                ogImage: seoData.ogImage || null,
                keywords: seoData.keywords || null,
                canonicalUrl: seoData.canonicalUrl || null,
            },
            include: { post: { select: { slug: true } } },
        });

        refreshNotes(result.post.slug);
        return result;
    } catch (error) {
        console.error("Database error when saving SEO data:", error);
        throw new Error("Failed to save SEO data");
    }
}
