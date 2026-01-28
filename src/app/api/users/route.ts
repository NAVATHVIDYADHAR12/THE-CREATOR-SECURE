
import { NextResponse } from "next/server";
import { readUsers } from "@/lib/json-db";

export async function GET(req: Request) {
    try {
        const users = await readUsers();
        // Filter out sensitive data usually, but for admin we might want to see mostly everything except passwords
        const safeUsers = users.map(u => ({
            id: u._id,
            name: u.name,
            email: u.email,
            role: u.role,
            createdAt: u.createdAt,
            // Include other profile fields if needed
        }));
        return NextResponse.json(safeUsers, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: "Error fetching users" }, { status: 500 });
    }
}
