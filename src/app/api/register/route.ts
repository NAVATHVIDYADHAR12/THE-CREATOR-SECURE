import { NextResponse } from "next/server";
import { readUsers, writeUsers } from "@/lib/json-db";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { User } from "@/lib/types";

export async function POST(req: Request) {
    try {
        const { name, email, password } = await req.json();

        const users = await readUsers();

        // 1. Check if user already exists
        const existingUser = users.find((u) => u.email === email);
        if (existingUser) {
            return NextResponse.json(
                { message: "User already exists" },
                { status: 400 }
            );
        }

        // 2. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);


        // 3. Create new user
        const newUser: User = {
            _id: randomUUID(), // Generate a UUID
            name,
            email,
            password: hashedPassword,
            role: "student", // Default role
            createdAt: new Date().toISOString(),
        };

        users.push(newUser);
        await writeUsers(users);

        return NextResponse.json(
            { message: "User created successfully", userId: newUser._id },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error("Registration Error:", error);
        return NextResponse.json(
            {
                message: "Internal Server Error",
                error: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        );
    }
}
