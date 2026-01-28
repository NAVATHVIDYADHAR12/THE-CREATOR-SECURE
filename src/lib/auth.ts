import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import LinkedInProvider from "next-auth/providers/linkedin";
import CredentialsProvider from "next-auth/providers/credentials";
import { readUsers } from "@/lib/json-db";
import bcrypt from "bcryptjs";
import { User } from "@/lib/types";

export const authOptions: NextAuthOptions = {
    providers: [
        LinkedInProvider({
            clientId: process.env.LINKEDIN_CLIENT_ID || "",
            clientSecret: process.env.LINKEDIN_CLIENT_SECRET || "",
            authorization: {
                params: {
                    scope: 'openid profile email w_member_social'
                }
            }
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        }),
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                const users = await readUsers();
                const user = users.find((u) => u.email === credentials?.email);

                if (!user) {
                    throw new Error("No user found with this email");
                }

                // Ensure user has a password (google auth users might not)
                if (!user.password) {
                    throw new Error("Please sign in with your social account");
                }

                const isValid = await bcrypt.compare(
                    credentials?.password || "",
                    user.password
                );

                if (!isValid) {
                    throw new Error("Incorrect password");
                }

                return {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    image: user.profilePic // Map profilePic to standard NextAuth image field
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user, account }) {
            if (account) {
                token.accessToken = account.access_token;
            }
            if (user) {
                token.id = user.id;
                token.role = (user as any).role;
                token.picture = user.image; // Persist image to token
            }
            return token;
        },
        async session({ session, token }) {
            return {
                ...session,
                user: {
                    ...session.user,
                    id: token.id,
                    role: token.role,
                    image: token.picture // Ensure image is passed to client
                },
                accessToken: token.accessToken,
            };
        },
    },
    pages: {
        signIn: "/CreatorSecure/auth/signin",
    },
};
