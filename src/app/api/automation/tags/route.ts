import { NextRequest, NextResponse } from 'next/server';
import { getAllTags } from '@/lib/data/taxonomy';
import { limitCalls } from '@/lib/automation-guard';
import { isAuthorized } from '@/lib/auth-guards';

export async function GET(request: NextRequest) {
    try {
        const limited = limitCalls(request, 'tags');
        if (limited) return limited;
        if (!await isAuthorized(request)) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { tags } = await getAllTags({ returnAll: true });

        return NextResponse.json({
            tags: tags.map(tag => ({
                id: tag.id,
                name: tag.name,
                slug: tag.slug,
                postCount: tag._count.posts
            }))
        });

    } catch (error) {
        console.error('Error fetching tags:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
