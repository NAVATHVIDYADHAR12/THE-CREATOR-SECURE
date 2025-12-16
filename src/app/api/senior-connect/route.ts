import { NextResponse } from 'next/server';
import { getSeniors } from '@/lib/seniors-db';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const college = searchParams.get('college')?.toLowerCase() || "";
        const name = searchParams.get('name')?.toLowerCase() || "";
        const stream = searchParams.get('stream') || "";
        const year = searchParams.get('year') || "";
        const degree = searchParams.get('degree') || "";

        let seniors = getSeniors();

        // Filter Logic
        if (college) {
            seniors = seniors.filter(s => s.college.toLowerCase().includes(college));
        }
        if (name) {
            seniors = seniors.filter(s => s.name.toLowerCase().includes(name));
        }
        if (stream) {
            seniors = seniors.filter(s => s.stream === stream);
        }
        if (year) {
            seniors = seniors.filter(s => s.year === year);
        }
        if (degree) {
            seniors = seniors.filter(s => s.degree === degree);
        }

        return NextResponse.json(seniors);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch seniors" }, { status: 500 });
    }
}
