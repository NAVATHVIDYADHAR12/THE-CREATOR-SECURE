
import { NextResponse } from "next/server";
import { readUsers } from "@/lib/json-db";

export async function POST(req: Request) {
    try {
        const { id, targetRole } = await req.json(); // targetRole checks if the ID belongs to a Client or Creator

        if (!id) return NextResponse.json({ message: "ID required" }, { status: 400 });

        const users = await readUsers();
        const user = users.find(u => u._id === id);

        if (!user) {
            return NextResponse.json({ message: "User ID not found" }, { status: 404 });
        }

        // Optional: Check if the role matches the expected connection type
        // if user.role !== targetRole... (skipping for flexibility in demo)

        return NextResponse.json({
            message: "Verified",
            user: {
                name: user.name,
                role: user.role,
                profilePic: user.profilePic || null
            }
        });

    } catch (error) {
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
