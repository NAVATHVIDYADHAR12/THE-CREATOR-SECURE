
import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Create unique filename
        const filename = `${Date.now()}-${file.name.replace(/\s/g, '-')}`;
        const uploadDir = path.join(process.cwd(), "public", "project-images");
        const filepath = path.join(uploadDir, filename);

        // Ensure directory exists
        await import("fs/promises").then(fs => fs.mkdir(uploadDir, { recursive: true }));
        await writeFile(filepath, buffer);

        return NextResponse.json({
            success: true,
            url: `/project-images/${filename}`
        });

    } catch (error) {
        console.error("Upload handler error:", error);
        return NextResponse.json({ error: "Upload failed" }, { status: 500 });
    }
}
