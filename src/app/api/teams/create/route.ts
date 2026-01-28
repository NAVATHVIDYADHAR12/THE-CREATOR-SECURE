
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readUsers, writeUsers } from "@/lib/json-db";

// VERY SIMPLIFIED TEAM CREATION MOCK
// In a real DB, teams would be a separate collection.
// Here we'll stick them on the user object for the "Owner" and just assume that works for MVP display.

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        // @ts-ignore
        const userId = session.user.id;
        const users = await readUsers();

        const currentUserIndex = users.findIndex(u => u._id === userId);
        if (currentUserIndex === -1) return NextResponse.json({ message: "User not found" }, { status: 404 });

        const newTeam = {
            id: Date.now().toString(),
            name: body.name,
            description: body.description,
            category: body.category,
            leaderId: userId,
            // @ts-ignore
            leaderName: session.user.name,
            createdAt: new Date().toISOString(),
            members: [
                {
                    userId: userId,
                    // @ts-ignore
                    name: session.user.name,
                    role: 'Leads',
                    joinedAt: new Date().toISOString(),
                    // @ts-ignore
                    profilePic: session.user.image
                }
            ]
        };

        // Initialize teams array if not exists
        if (!users[currentUserIndex].teams) users[currentUserIndex].teams = [];

        // Add to user's teams
        // @ts-ignore
        users[currentUserIndex].teams.push(newTeam);

        await writeUsers(users);

        return NextResponse.json({ message: "Team Created", team: newTeam }, { status: 200 });

    } catch (e) {
        return NextResponse.json({ message: "Error" }, { status: 500 });
    }
}
