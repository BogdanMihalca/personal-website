"use server";

import { prisma } from "../prisma";
import { requirePostAccess } from "../auth-guards";
import { refreshNotes } from "../data/notes";
import type { SEOData } from "@/lib/types/form-types";

function safeUrlOrNull(value?: string | null): string | null {
    const trimmed = value?.trim();
    if (!trimmed) return null;
    if (/^\/(?![/\\])/.test(trimmed) && !/[\u0000-\u001f]/.test(trimmed)) return trimmed;
    try {
        return new URL(trimmed).protocol === "https:" ? trimmed : null;
    } catch {
        return null;
    }
}

export async function upsertSEOData(postId: number, seoData: SEOData) {
    await requirePostAccess(postId);
    const fields = {
        metaTitle: seoData.metaTitle || null,
        metaDesc: seoData.metaDesc || null,
        ogTitle: seoData.ogTitle || null,
        ogDesc: seoData.ogDesc || null,
        ogImage: safeUrlOrNull(seoData.ogImage),
        keywords: seoData.keywords || null,
        canonicalUrl: safeUrlOrNull(seoData.canonicalUrl),
    };

    try {
        const result = await prisma.postSEO.upsert({
            where: { postId },
            update: fields,
            create: { postId, ...fields },
            include: { post: { select: { slug: true } } },
        });

        refreshNotes(result.post.slug);
        return result;
    } catch (error) {
        console.error("Database error when saving SEO data:", error);
        throw new Error("Failed to save SEO data");
    }
}
