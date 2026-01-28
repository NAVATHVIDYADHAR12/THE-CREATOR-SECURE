
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readUsers, writeUsers } from "@/lib/json-db"; // Changed from lib/db
import { Post } from "@/lib/types";

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const { caption, imageUrl } = await req.json();
        // @ts-ignore
        const userId = session.user.id;

        const users = await readUsers();
        const userIndex = users.findIndex(u => u._id === userId);

        if (userIndex === -1) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const newPost: Post = {
            id: Date.now().toString(),
            userId: userId,
            caption,
            imageUrl,
            likes: [],
            comments: [],
            createdAt: new Date().toISOString()
        };

        const userContacts = users[userIndex];
        if (!userContacts.posts) userContacts.posts = [];
        userContacts.posts.unshift(newPost); // Add to top

        await writeUsers(users);

        return NextResponse.json({ message: "Post created", post: newPost }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Internal Error" }, { status: 500 });
    }
}
