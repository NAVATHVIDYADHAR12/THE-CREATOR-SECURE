import { NextResponse } from 'next/server';
import { toggleFollowSenior } from '@/lib/seniors-db';

export async function POST(req: Request) {
    try {
        const { id } = await req.json();

        if (!id) {
            return NextResponse.json({ error: "ID is required" }, { status: 400 });
        }

        const updatedSenior = toggleFollowSenior(id);

        if (!updatedSenior) {
            return NextResponse.json({ error: "Senior not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, senior: updatedSenior });
    } catch (error) {
        return NextResponse.json({ error: "Failed to update follow status" }, { status: 500 });
    }
}
