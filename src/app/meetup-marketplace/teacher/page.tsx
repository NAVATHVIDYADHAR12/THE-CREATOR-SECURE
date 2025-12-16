"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function TeacherMarketplace() {
    return (
        <main className="min-h-screen bg-black text-white p-6 sm:p-20 relative">
            <Navbar />

            {/* Back Button */}
            <div className="absolute top-24 left-6 sm:left-20">
                <Link href="/meetup-marketplace" className="flex items-center gap-2 text-gray-400 hover:text-white transition group">
                    <div className="p-2 bg-white/5 rounded-full group-hover:bg-white/10 transition">
                        <ArrowLeft size={20} />
                    </div>
                    <span>Back to Marketplace</span>
                </Link>
            </div>

            <div className="max-w-3xl mx-auto space-y-6 pt-20 text-center">
                <h1 className="text-5xl font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
                    Teacher Marketplace
                </h1>
                <p className="text-xl text-gray-400">
                    Welcome to the Mentor & Tutor Hub. This is where you can manage your tutoring sessions, create courses, and connect with students.
                </p>
                <div className="p-10 bg-white/5 rounded-2xl border border-white/10 mt-10">
                    <p className="border-b border-white/10 pb-4 mb-4 font-bold text-lg">Registration Status</p>
                    <p className="text-green-400 font-bold text-2xl">Application Received</p>
                    <p className="text-gray-400 mt-2">Thank you for showing interest in joining as a tutor. We will review your profile and get back to you.</p>
                </div>
            </div>
        </main>
    );
}
