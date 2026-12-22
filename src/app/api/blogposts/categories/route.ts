import { NextResponse } from 'next/server';
import { publishedPostWhere } from '@/lib/data/notes';
import { prisma } from '@/lib/prisma';


export async function GET() {
    try {
        const categories = await prisma.category.findMany({
            where: {
                posts: { some: publishedPostWhere }
            },
            include: {
                _count: {
                    select: { posts: { where: publishedPostWhere } }
                }
            },
            orderBy: {
                name: 'asc'
            }
        });

        return NextResponse.json(categories);
    } catch (error) {
        console.error('Error fetching categories:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
