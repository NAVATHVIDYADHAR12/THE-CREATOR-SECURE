import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readTeams, writeTeams, readUsers } from "@/lib/json-db";
import { Team, TeamMember } from "@/lib/types";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const teams = await readTeams();

    // Filter teams where user is leader or member
    const myTeams = teams.filter(t =>
        t.leaderId === userId || t.members.some(m => m.userId === userId)
    );

    return NextResponse.json(myTeams);
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, category, initialMembers } = body;

    const teams = await readTeams();
    const newTeam: Team = {
        id: crypto.randomUUID(),
        name,
        description: description || "",
        leaderId: session.user.id,
        leaderName: session.user.name || "Unknown",
        category,
        members: [
            // Add creator as member/lead
            {
                userId: session.user.id,
                name: session.user.name || "Unknown",
                role: 'Leader', // using string as per existing types
                joinedAt: new Date().toISOString(),
                profilePic: (session.user as any).image || (session.user as any).profilePic
            },
            ...(initialMembers || [])
        ],
        createdAt: new Date().toISOString()
    };

    teams.push(newTeam);
    await writeTeams(teams);

    return NextResponse.json(newTeam);
}

export async function DELETE(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    const teams = await readTeams();
    const teamIndex = teams.findIndex(t => t.id === id);

    if (teamIndex === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Only leader can delete
    if (teams[teamIndex].leaderId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    teams.splice(teamIndex, 1);
    await writeTeams(teams);

    return NextResponse.json({ success: true });
}

export async function PUT(req: Request) {
    // Add Member logic or Update Team info
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, action, memberId } = body;

    const teams = await readTeams();
    const team = teams.find(t => t.id === id);

    if (!team) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (action === 'leave') {
        team.members = team.members.filter(m => m.userId !== session.user.id);
        if (team.members.length === 0) {
            // Delete team if empty? Or keep? Let's delete if empty
            const idx = teams.findIndex(t => t.id === id);
            teams.splice(idx, 1);
        }
    } else if (action === 'remove_member' && team.leaderId === session.user.id) {
        team.members = team.members.filter(m => m.userId !== memberId);
    }

    await writeTeams(teams);
    return NextResponse.json({ success: true, team });
}
