import { NextResponse } from 'next/server';
import { toggleFollowJunior } from '@/lib/juniors-db';

export async function POST(req: Request) {
    try {
        const { id } = await req.json();
        const updatedJunior = toggleFollowJunior(id);

        if (updatedJunior) {
            return NextResponse.json({ success: true, junior: updatedJunior });
        } else {
            return NextResponse.json({ success: false, error: "Junior not found" }, { status: 404 });
        }
    } catch (error) {
        return NextResponse.json({ success: false, error: "Action failed" }, { status: 500 });
    }
}
