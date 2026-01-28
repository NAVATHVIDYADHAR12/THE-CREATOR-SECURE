import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { readChatMessages, writeChatMessages } from "@/lib/json-db";
import { ChatMessage } from "@/lib/types";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const teamId = searchParams.get('teamId');
    const mode = searchParams.get('mode'); // 'group' or 'dm'
    const partnerId = searchParams.get('partnerId'); // For DM

    if (!teamId) return NextResponse.json({ error: "Missing Team ID" }, { status: 400 });

    const allMessages = await readChatMessages();

    // Sort by timestamp
    const sortedMessages = allMessages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    let filteredMessages: ChatMessage[] = [];

    if (mode === 'group') {
        filteredMessages = sortedMessages.filter(m => m.teamId === teamId && m.type === 'group');
    } else if (mode === 'dm' && partnerId) {
        const userId = session.user.id;
        filteredMessages = sortedMessages.filter(m =>
            m.teamId === teamId &&
            m.type === 'dm' &&
            ((m.senderId === userId && m.recipientId === partnerId) ||
                (m.senderId === partnerId && m.recipientId === userId))
        );
    } else {
        // Default to all relevant messages for this user in this team (maybe for search/export)
        // Or simplified: just return group messages
        filteredMessages = sortedMessages.filter(m => m.teamId === teamId && m.type === 'group');
    }

    return NextResponse.json(filteredMessages);
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { teamId, content, type, recipientId } = body;

    if (!teamId || !content) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const messages = await readChatMessages();
    const newMessage: ChatMessage = {
        id: crypto.randomUUID(),
        teamId,
        senderId: session.user.id,
        senderName: session.user.name || "Unknown",
        senderImage: (session.user as any).image || (session.user as any).profilePic,
        content,
        type: type || 'group',
        recipientId,
        timestamp: new Date().toISOString()
    };

    messages.push(newMessage);
    await writeChatMessages(messages);

    return NextResponse.json(newMessage);
}
