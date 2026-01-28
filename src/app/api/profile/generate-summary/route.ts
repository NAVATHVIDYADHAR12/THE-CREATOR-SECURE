
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readUsers, writeUsers } from "@/lib/json-db";

const GROQ_API_KEY = process.env.GROQ_API_KEY;

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        // @ts-ignore
        const userId = session.user.id;
        const users = await readUsers();
        const userIndex = users.findIndex(u => u._id === userId);

        if (userIndex === -1) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const user = users[userIndex];

        // Prepare context for AI
        const context = `
            Name: ${user.name}
            Role: ${user.role}
            Profession: ${user.profession || "Not specified"}
            Bio: ${user.bio || "Not specified"}
            Skills: ${user.skills?.join(", ") || "None"}
            Experience: ${user.experience || "None"}
            Certificates: ${user.certificates?.map(c => c.title).join(", ") || "None"}
            Badges: ${user.badges?.map(b => b.name).join(", ") || "None"}
        `;

        const prompt = `
            You are a professional profile analyst. Based on the following user data, write a concise, impressive, and engaging 2-3 sentence summary suitable for a spoken introduction.
            Focus on their role, key skills, and major achievements.
            Do not use "He/She", use first person "I" or third person "${user.name}" as appropriate for a bio but keep it sounding like a personal assistant introducing them.
            Actually, make it sound like an AI assistant introducing the creator. "This is [Name], a [Role]..."
            
            User Data:
            ${context}

            Summary:
        `;

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: [{ role: "user", content: prompt }],
                model: "llama3-8b-8192",
                temperature: 0.7,
            })
        });

        if (!response.ok) {
            throw new Error("AI Service Failed");
        }

        const aiData = await response.json();
        const summary = aiData.choices[0]?.message?.content?.trim() || "Could not generate summary.";

        // Save to DB
        users[userIndex].summary = summary;
        await writeUsers(users);

        return NextResponse.json({ summary }, { status: 200 });

    } catch (error) {
        console.error("AI Generation Error:", error);
        return NextResponse.json({ message: "Internal Error" }, { status: 500 });
    }
}
