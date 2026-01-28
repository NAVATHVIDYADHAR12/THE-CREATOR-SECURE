
import { NextResponse } from "next/server";
import { readUsers, writeUsers } from "@/lib/json-db";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
    try {
        const { name, email, password, role } = await req.json();

        if (!name || !email || !password || !role) {
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { message: "Password must be at least 6 characters" },
                { status: 400 }
            );
        }

        const users = await readUsers();
        const existingUser = users.find((u) => u.email === email);

        if (existingUser) {
            return NextResponse.json(
                { message: "User already exists" },
                { status: 409 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            _id: uuidv4(),
            name,
            email,
            password: hashedPassword,
            role,
            createdAt: new Date().toISOString(),
            // Initialize arrays to prevent undefined errors
            certificates: [],
            badges: [],
            posts: [],
            followers: [],
            following: [],
            skills: [],
            socialLinks: []
        };

        const updatedUsers = [...users, newUser];
        await writeUsers(updatedUsers);

        return NextResponse.json(
            { message: "User created successfully", userId: newUser._id },
            { status: 201 }
        );
    } catch (error) {
        console.error("Signup error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
