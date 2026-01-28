
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readUsers, writeUsers } from "@/lib/json-db";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const { id } = await req.json();
        // @ts-ignore
        const userId = session.user.id;
        const users = await readUsers();
        const userIndex = users.findIndex(u => u._id === userId);

        if (userIndex === -1) return NextResponse.json({ message: "User not found" }, { status: 404 });

        if (users[userIndex].badges) {
            users[userIndex].badges = users[userIndex].badges.filter(b => b.id !== id);
            await writeUsers(users);
        }

        return NextResponse.json({ success: true }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: "Internal Error" }, { status: 500 });
    }
}
