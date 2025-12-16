import { NextResponse } from 'next/server';
import { getJuniors } from '@/lib/juniors-db';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const college = searchParams.get('college')?.toLowerCase() || "";
        const name = searchParams.get('name')?.toLowerCase() || "";
        const stream = searchParams.get('stream') || "";
        const year = searchParams.get('year') || "";
        const degree = searchParams.get('degree') || "";

        let juniors = getJuniors();

        // Filter Logic
        if (college) {
            juniors = juniors.filter(j => j.college.toLowerCase().includes(college));
        }
        if (name) {
            juniors = juniors.filter(j => j.name.toLowerCase().includes(name));
        }
        if (stream) {
            juniors = juniors.filter(j => j.stream === stream);
        }
        if (year) {
            juniors = juniors.filter(j => j.year === year);
        }
        if (degree) {
            juniors = juniors.filter(j => j.degree === degree);
        }

        return NextResponse.json(juniors);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch juniors" }, { status: 500 });
    }
}
