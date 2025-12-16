import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        // Detailed debug logging
        console.log("Session:", JSON.stringify(session, null, 2));

        if (!session || !session.accessToken) {
            return NextResponse.json({ error: "Not authenticated with LinkedIn" }, { status: 401 });
        }

        const { content } = await req.json();

        // 1. Get User URN (Person ID)
        const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
            headers: {
                Authorization: `Bearer ${(session as any).accessToken}`,
            },
        });

        if (!profileRes.ok) {
            const errorText = await profileRes.text();
            console.error("LinkedIn Profile Error:", errorText);
            return NextResponse.json({ error: "Failed to fetch LinkedIn profile", details: errorText }, { status: profileRes.status });
        }

        const profileData = await profileRes.json();
        const personUrn = `urn:li:person:${profileData.sub}`;

        // 2. Create UGC Post (Share)
        const postBody = {
            author: personUrn,
            lifecycleState: "PUBLISHED",
            specificContent: {
                "com.linkedin.ugc.ShareContent": {
                    shareCommentary: {
                        text: content
                    },
                    shareMediaCategory: "NONE"
                }
            },
            visibility: {
                "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
            }
        };

        const postRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${(session as any).accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(postBody),
        });

        if (!postRes.ok) {
            const errorText = await postRes.text();
            console.error("LinkedIn Post Error:", errorText);
            return NextResponse.json({ error: "Failed to post to LinkedIn", details: errorText }, { status: postRes.status });
        }

        const postData = await postRes.json();
        return NextResponse.json({ success: true, postId: postData.id });

    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
    }
}
