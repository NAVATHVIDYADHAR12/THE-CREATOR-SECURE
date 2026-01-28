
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
        const { title, issuer, date, fileUrl, description } = await req.json();
        // @ts-ignore
        const userId = session.user.id;
        const users = await readUsers();
        const userIndex = users.findIndex(u => u._id === userId);

        if (userIndex === -1) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const newCert = {
            id: uuidv4(),
            title,
            issuer,
            date,
            fileUrl, // Base64 image/pdf data
            description,
            likes: 0,
            comments: 0
        };

        if (!users[userIndex].certificates) users[userIndex].certificates = [];
        users[userIndex].certificates.push(newCert);

        await writeUsers(users);

        return NextResponse.json(newCert, { status: 200 });

    } catch (error) {
        console.error("Add Cert Error:", error);
        return NextResponse.json({ message: "Internal Error" }, { status: 500 });
    }
}
