
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readSearchProfiles, writeSearchProfiles, readUsers, writeUsers } from "@/lib/json-db";
import { SearchProfile } from "@/lib/types";

// GET: Fetch all profiles
export async function GET() {
    try {
        const profiles = await readSearchProfiles();
        return NextResponse.json(profiles);
    } catch (e) {
        return NextResponse.json({ message: "Error fetching profiles" }, { status: 500 });
    }
}

// POST: Join as Interested (Create Profile)
export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        // @ts-ignore
        const userId = session.user.id;

        const profiles = await readSearchProfiles();

        // Optional: Check if user already has a profile of this type?
        // For now, let's assume one profile per type per user is allowed, or allow multiples.
        // Let's enforce 1 profile per user for simplicity unless they want to create multiple "Agency" listings.

        const newProfile: SearchProfile = {
            id: Date.now().toString(),
            userId: userId,
            name: body.name,
            role: body.role,
            skills: body.skills,
            rating: body.rating || 5.0,
            hourlyRate: body.hourlyRate,
            image: body.image,
            type: body.type,
            verified: body.verified || false,
            bio: body.bio,
            createdAt: new Date().toISOString()
        };

        profiles.push(newProfile);
        await writeSearchProfiles(profiles);

        // If it's an agency, we might still want to call the team creation logic
        // But for "Search" persistence, this file is the source of truth.

        return NextResponse.json(newProfile);

    } catch (e) {
        return NextResponse.json({ message: "Error" }, { status: 500 });
    }
}

// PUT: Update Profile
export async function PUT(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        // @ts-ignore
        const userId = session.user.id;
        const { id, ...updates } = body;

        const profiles = await readSearchProfiles();
        const index = profiles.findIndex(p => p.id === id);

        if (index === -1) return NextResponse.json({ message: "Profile not found" }, { status: 404 });

        // Ownership Link Check
        if (profiles[index].userId !== userId) {
            return NextResponse.json({ message: "Forbidden" }, { status: 403 });
        }

        profiles[index] = { ...profiles[index], ...updates };
        await writeSearchProfiles(profiles);

        return NextResponse.json(profiles[index]);
    } catch (e) {
        return NextResponse.json({ message: "Error" }, { status: 500 });
    }
}

// DELETE: Unjoin / Remove Profile
export async function DELETE(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    try {
        const { id } = await req.json();
        // @ts-ignore
        const userId = session.user.id;

        let profiles = await readSearchProfiles();
        const profile = profiles.find(p => p.id === id);

        if (!profile) return NextResponse.json({ message: "Profile not found" }, { status: 404 });

        // Ownership Check
        if (profile.userId !== userId) {
            return NextResponse.json({ message: "Forbidden" }, { status: 403 });
        }

        profiles = profiles.filter(p => p.id !== id);
        await writeSearchProfiles(profiles);

        return NextResponse.json({ message: "Deleted successfully" });
    } catch (e) {
        return NextResponse.json({ message: "Error" }, { status: 500 });
    }
}
