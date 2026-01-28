
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readUsers } from "@/lib/json-db";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        // @ts-ignore
        const userId = session.user.id;
        const users = await readUsers();
        const user = users.find(u => u._id === userId);

        if (!user) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        // Return full user object (excluding password ideally, but for MVP internal use strict checks later)
        const { password, ...safeUser } = user;
        return NextResponse.json(safeUser, { status: 200 });

    } catch (e) {
        return NextResponse.json({ message: "Error" }, { status: 500 });
    }
}
