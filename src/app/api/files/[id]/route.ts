import { NextRequest, NextResponse } from 'next/server';
import { db as neonDb } from '@/lib/neon-db';

// GET /api/files/[id] - Get a specific file with content
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        if (!neonDb.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const file = await neonDb.getFileById(params.id);

        if (!file) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        // Check if user has purchased (would need auth)
        const { searchParams } = new URL(request.url);
        const includeContent = searchParams.get('content') === 'true';

        let content = null;
        if (includeContent) {
            content = await neonDb.getFileContent(params.id);
        }

        return NextResponse.json({ file, content });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to fetch file' }, { status: 500 });
    }
}

// DELETE /api/files/[id] - Delete a file
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        if (!neonDb.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const success = await neonDb.deleteFile(params.id);

        if (!success) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 });
    }
}

// PATCH /api/files/[id] - Update a file
export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        if (!neonDb.isConnected()) {
            return NextResponse.json({ error: 'Database not connected' }, { status: 503 });
        }

        const body = await request.json();
        const file = await neonDb.updateFile(params.id, body);

        if (!file) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        return NextResponse.json({ file });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Failed to update file' }, { status: 500 });
    }
}
