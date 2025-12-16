import { NextResponse } from "next/server";
import { readUsers } from "@/lib/json-db";

export async function GET() {
    try {
        const users = await readUsers();
        return NextResponse.json(users);
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch users" },
            { status: 500 }
        );
    }
}
