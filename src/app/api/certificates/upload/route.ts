
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // Assuming authOptions is exported from here
import { readUsers, writeUsers } from "@/lib/json-db";
import { User, Certificate } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

// Mock AI Analysis function
async function analyzeCertificate(file: File): Promise<Partial<Certificate>> {
    // In a real app, this would send the file to Gemini API
    // For now, we'll simulate extraction based on filename or random data

    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate delay

    return {
        title: file.name.split('.')[0].replace(/-/g, ' ') || "Certified Developer",
        issuer: "Tech Academy (AI Verified)",
        date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    };
}

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const title = formData.get("title") as string || file.name.split(".")[0];
        const issuer = formData.get("issuer") as string || "Unknown Issuer";
        const date = formData.get("date") as string || new Date().toLocaleDateString();
        const description = formData.get("description") as string || "";

        // In a real app, we would:
        // 1. Upload file to S3/Cloudinary
        // 2. Use a real AI service to OCR/Analyze the file

        // Mock Analysis Result
        const newCertificate: Certificate = {
            id: uuidv4(),
            title: title,
            issuer: issuer,
            date: date,
            fileUrl: `/uploads/${file.name}`, // Mock URL
            description: description
        };

        // 3. Update User Database
        const users = await readUsers();
        const userIndex = users.findIndex(u => u.email === session.user?.email);

        if (userIndex === -1) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const currentUser = users[userIndex];
        const updatedUser = {
            ...currentUser,
            certificates: [newCertificate, ...(currentUser.certificates || [])]
        };

        users[userIndex] = updatedUser;
        await writeUsers(users);

        return NextResponse.json({
            success: true,
            certificate: newCertificate,
            message: "Certificate analyzed and added successfully!"
        });

    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
