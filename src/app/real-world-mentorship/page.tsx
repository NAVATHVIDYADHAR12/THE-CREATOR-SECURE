"use client";

import React from "react";
import Link from "next/link";
import { GraduationCap, Briefcase, ArrowRight, Shield } from "lucide-react";
import { motion } from "framer-motion";

export default function RoleSelectionPage() {
    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(76,29,149,0.1),transparent_70%)]" />
            <div className="absolute w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] -top-20 -left-20" />
            <div className="absolute w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[100px] -bottom-20 -right-20" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="text-center z-10 mb-16"
            >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm mb-6">
                    <Shield className="w-4 h-4 text-green-400" />
                    <span>Secure Mentorship Ecosystem</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-bold mb-6">
                    Select Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Role</span>
                </h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                    Enter the Real World Mentoring ecosystem. Connect, learn, and earn through secure professional collaboration.
                </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8 w-full max-w-5xl z-10">
                {/* Student Card */}
                <Link href="/real-world-mentorship/student" className="group">
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-white/5 border border-white/10 rounded-3xl p-10 h-full hover:bg-white/10 transition-all duration-300 relative overflow-hidden group-hover:border-purple-500/50"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                            <GraduationCap size={150} />
                        </div>

                        <div className="bg-purple-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-purple-500/30 transition-colors">
                            <GraduationCap className="w-8 h-8 text-purple-400" />
                        </div>

                        <h2 className="text-3xl font-bold mb-4 group-hover:text-purple-400 transition-colors">Student & Fresher</h2>
                        <ul className="space-y-3 text-gray-400 mb-8">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                                Find Real-World Projects
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                                Get Mentorship from Pros
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                                Earn "Second Salary" via Gigs
                            </li>
                        </ul>

                        <div className="flex items-center gap-2 text-purple-400 font-medium pb-2 border-b border-purple-500/30 w-fit group-hover:text-purple-300">
                            Enter as Student <ArrowRight className="w-4 h-4" />
                        </div>
                    </motion.div>
                </Link>

                {/* Professional Card */}
                <Link href="/real-world-mentorship/professional" className="group">
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-white/5 border border-white/10 rounded-3xl p-10 h-full hover:bg-white/10 transition-all duration-300 relative overflow-hidden group-hover:border-cyan-500/50"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Briefcase size={150} />
                        </div>

                        <div className="bg-cyan-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-cyan-500/30 transition-colors">
                            <Briefcase className="w-8 h-8 text-cyan-400" />
                        </div>

                        <h2 className="text-3xl font-bold mb-4 group-hover:text-cyan-400 transition-colors">Working Professional</h2>
                        <ul className="space-y-3 text-gray-400 mb-8">
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                                Hire Talent for Projects
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                                Secure Data Vault & DRM
                            </li>
                            <li className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                                Mentor the Next Gen
                            </li>
                        </ul>

                        <div className="flex items-center gap-2 text-cyan-400 font-medium pb-2 border-b border-cyan-500/30 w-fit group-hover:text-cyan-300">
                            Enter as Professional <ArrowRight className="w-4 h-4" />
                        </div>
                    </motion.div>
                </Link>
            </div>

            <Link href="/meetup-marketplace" className="mt-16 text-gray-500 hover:text-white transition-colors flex items-center gap-2">
                <ArrowRight className="w-4 h-4 rotate-180" /> Back to Meet-up Market Place
            </Link>
        </div>
    );
}
