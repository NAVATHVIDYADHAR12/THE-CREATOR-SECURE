
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const { title, issuer, date } = await req.json();

        if (!title || !issuer) {
            return NextResponse.json({ error: "Title and Issuer are required" }, { status: 400 });
        }

        // Mock AI Generation if no API key is present
        // In a real scenario, we would call Gemini or OpenAI here.
        const descriptions = [
            `Successfully completed the "${title}" certification from ${issuer}. This comprehensive course covered advanced topics and practical applications, demonstrating a strong commitment to professional development in the field. Completed in ${date}.`,
            `Awarded the "${title}" by ${issuer} on ${date}. This achievement signifies a mastery of core concepts and technical skills, validated through rigorous assessment and project work.`,
            `Proud recipient of the "${title}" from ${issuer}. This credential highlights expertise and dedication, serving as a testament to continuous learning and excellence. Date of achievement: ${date}.`
        ];

        // Pick a random description for variety
        const randomDesc = descriptions[Math.floor(Math.random() * descriptions.length)];

        return NextResponse.json({ description: randomDesc });

    } catch (error) {
        console.error("AI Generation error:", error);
        return NextResponse.json({ error: "Failed to generate description" }, { status: 500 });
    }
}
