import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import AIChatWidget from "@/components/AIChatWidget";
import CustomCursor from "@/components/CustomCursor";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "CreaterSecure.Edu",
    description: "The Futuristic AI-Powered Student Ecosystem",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={inter.className} suppressHydrationWarning>
                <Providers>
                    <CustomCursor />
                    {children}
                    <AIChatWidget />
                </Providers>
            </body>
        </html>
    );
}
