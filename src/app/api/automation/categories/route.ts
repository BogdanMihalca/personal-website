import { NextRequest, NextResponse } from 'next/server';
import { getAllCategories } from '@/lib/data/taxonomy';
import { limitCalls } from '@/lib/automation-guard';
import { isAuthorized } from '@/lib/auth-guards';

export async function GET(request: NextRequest) {
    try {
        const limited = limitCalls(request, 'categories');
        if (limited) return limited;
        if (!await isAuthorized(request)) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { categories } = await getAllCategories({ returnAll: true });

        return NextResponse.json({
            categories: categories.map(category => ({
                id: category.id,
                name: category.name,
                slug: category.slug,
                description: category.description,
                image: category.image,
                postCount: category._count.posts
            }))
        });

    } catch (error) {
        console.error('Error fetching categories:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
