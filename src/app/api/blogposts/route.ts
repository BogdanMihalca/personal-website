import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser, isAuthorized, isStaff } from '@/lib/auth-guards';

export async function POST(request: NextRequest) {
    if (!(await isAuthorized(request)) && !isStaff(await getCurrentUser())) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Use /api/automation/create-post' }, { status: 405 });
}