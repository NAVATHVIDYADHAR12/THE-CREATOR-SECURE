
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readUsers, writeUsers } from "@/lib/json-db";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const { name, imageUrl, description } = await req.json();
        // @ts-ignore
        const userId = session.user.id;
        const users = await readUsers();
        const userIndex = users.findIndex(u => u._id === userId);

        if (userIndex === -1) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const newBadge = {
            id: uuidv4(),
            name,
            imageUrl, // Base64 data
            date: new Date().toISOString(),
            description
        };

        if (!users[userIndex].badges) users[userIndex].badges = [];
        users[userIndex].badges.push(newBadge);

        await writeUsers(users);

        return NextResponse.json(newBadge, { status: 200 });

    } catch (error) {
        console.error("Add Badge Error:", error);
        return NextResponse.json({ message: "Internal Error" }, { status: 500 });
    }
}
