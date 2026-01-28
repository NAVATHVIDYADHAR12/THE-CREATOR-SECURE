
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readUsers, writeUsers } from "@/lib/json-db";

export async function PUT(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const updates = await req.json();
        // @ts-ignore
        const userId = session.user.id;

        const users = await readUsers();
        const userIndex = users.findIndex(u => u._id === userId);

        if (userIndex === -1) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        // Update user fields
        users[userIndex] = { ...users[userIndex], ...updates };

        await writeUsers(users);

        return NextResponse.json({ message: "Profile updated", user: users[userIndex] }, { status: 200 });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Internal Error" }, { status: 500 });
    }
}
