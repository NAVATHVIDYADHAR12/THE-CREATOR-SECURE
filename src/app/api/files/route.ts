import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/neon-db';

// GET /api/files - Get marketplace files (paginated)
export async function GET(request: NextRequest) {
    try {
        if (!db.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category') || 'market';
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        let files;
        if (category === 'market') {
            files = await db.getMarketFiles(limit, offset);
        } else {
            // For vault files, we'd need user authentication
            // For now, return empty for unauthenticated
            files = [];
        }

        return NextResponse.json({ files, limit, offset });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 });
    }
}

// POST /api/files - Create a new file
export async function POST(request: NextRequest) {
    try {
        if (!db.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const body = await request.json();
        const { name, type, category, price, watermark, previewData, originalData } = body;

        if (!name || !type) {
            return NextResponse.json({ error: 'Name and type are required' }, { status: 400 });
        }

        const file = await db.createFile({
            name,
            type,
            category: category || 'vault',
            price: price || 0,
            owner_id: null, // Would come from auth
            preview_url: null,
            original_url: null,
            watermark_text: watermark?.text || 'PROTECTED',
            watermark_opacity: watermark?.opacity || 0.3,
            watermark_rotation: watermark?.rotation || -30,
            watermark_repeated: watermark?.repeated ?? true,
            file_size_bytes: previewData?.length || null,
            mime_type: null
        }, previewData, originalData);

        return NextResponse.json({ file }, { status: 201 });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to create file' }, { status: 500 });
    }
}
