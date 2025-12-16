
import { NextRequest, NextResponse } from "next/server";
import { readNotes, addNote } from "@/lib/notes-db";

export async function GET() {
    try {
        const notes = await readNotes();
        return NextResponse.json({ success: true, data: notes });
    } catch (error) {
        return NextResponse.json({ success: false, error: "Failed to fetch notes" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // Basic validation
        if (!body.title || !body.price || !body.fileUrl) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const newNote = await addNote(body);
        return NextResponse.json({ success: true, data: newNote });

    } catch (error) {
        console.error("Create Note Error:", error);
        return NextResponse.json({ error: "Failed to create note" }, { status: 500 });
    }
}
