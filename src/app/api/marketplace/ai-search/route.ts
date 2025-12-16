
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { readProjects } from "@/lib/projects-db";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
    try {
        const { query } = await req.json();

        if (!query) {
            return NextResponse.json({ error: "Query is required" }, { status: 400 });
        }

        // 1. Get all projects
        const allProjects = await readProjects();

        // 2. Prepare prompt for Gemini
        // We send a simplified version of projects to save tokens
        const projectsContext = allProjects.map(p => ({
            id: p._id,
            title: p.title,
            description: p.description,
            tags: p.tags.join(", ")
        }));

        const prompt = `
        You are an intelligent search assistant for a student project marketplace.
        
        User Query: "${query}"

        Here is the list of available projects:
        ${JSON.stringify(projectsContext)}

        Task:
        1. Analyze the user's query and the projects.
        2. Select the projects that are most relevant to the query.
        3. Return JSON ONLY in the following format:
        {
            "matches": [
                { "id": "project_id", "reason": "Why this matches" }
            ]
        }
        
        If no projects match well, return an empty array.
        `;

        // 3. Call AI
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // 4. Parse JSON
        // Gemini might wrap code in \`\`\`json ... \`\`\`, so we clean it
        const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const aiData = JSON.parse(cleanJson);

        // 5. Re-hydrate full project data
        // Filter and sort the original projects based on AI results
        const matchedProjects = aiData.matches.map((match: any) => {
            const fullProject = allProjects.find(p => p._id === match.id);
            return fullProject ? { ...fullProject, aiReason: match.reason } : null;
        }).filter(Boolean);

        return NextResponse.json({
            success: true,
            data: matchedProjects
        });

    } catch (error: any) {
        console.error("AI Search Error:", error);
        return NextResponse.json({
            error: error.message || "AI Analysis failed",
            details: error.toString()
        }, { status: 500 });
    }
}
