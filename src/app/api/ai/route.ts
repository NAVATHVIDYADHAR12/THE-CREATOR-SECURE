import { generateAIResponse } from "@/lib/ai-agent";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { message, history } = await req.json(); // Accept message from frontend
        if (!message) {
            return NextResponse.json(
                { error: "Message is required" },
                { status: 400 }
            );
        }

        // Pass history to the agent
        const response = await generateAIResponse(message, history || []);
        return NextResponse.json({ response });
    } catch (error: any) {
        console.error("AI Route Error:", error);
        return NextResponse.json(
            { error: error.message || "Internal Server Error" },
            { status: 500 }
        );
    }
}
