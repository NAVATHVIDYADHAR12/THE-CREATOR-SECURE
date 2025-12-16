import { NextRequest, NextResponse } from "next/server";
import { readProjects, addProject, updateProject } from "@/lib/projects-db";

export async function GET() {
    try {
        const projects = await readProjects();
        return NextResponse.json({ success: true, data: projects }, { status: 200 });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: "Failed to fetch projects" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        // Validate required fields
        if (!body.title || !body.studentName || !body.price) {
            return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
        }

        const project = await addProject(body);
        return NextResponse.json({ success: true, data: project }, { status: 201 });
    } catch (error: any) {
        console.error("Project creation error:", error);
        return NextResponse.json({ success: false, error: error.message || "Failed to create project" }, { status: 400 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { _id, ...updates } = body;

        if (!_id) {
            return NextResponse.json({ success: false, error: "Project ID is required" }, { status: 400 });
        }

        const updatedProject = await updateProject(_id, updates);

        if (!updatedProject) {
            return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: updatedProject });

    } catch (error) {
        console.error("Update error:", error);
        return NextResponse.json({ success: false, error: "Failed to update project" }, { status: 500 });
    }
}
