"use client";

import React, { useState, useEffect } from "react";
import {
    Briefcase, Building, MapPin, Search,
    CheckCircle, Shield, Users, MessageSquare
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function ProfessionalMentorshipPage() {
    const [isRegistered, setIsRegistered] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("mentorship_pro_profile");
        if (stored) setIsRegistered(true);
    }, []);

    if (isRegistered) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl text-center max-w-md">
                    <div className="w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-8 h-8 text-cyan-400" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">Registration Successful!</h2>
                    <p className="text-gray-400 mb-8">
                        Thank you for registering as a Professional. We will notify you when students are ready for mentorship.
                    </p>
                    <Link href="/real-world-mentorship" className="block w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
                        Back to Role Selection
                    </Link>
                </div>
            </div>
        );
    }

    return <ProfessionalRegistration onRegister={() => setIsRegistered(true)} />;
}

function ProfessionalRegistration({ onRegister }: { onRegister: () => void }) {
    const [formData, setFormData] = useState({
        name: "",
        title: "",
        company: "",
        location: "",
        linkedin: "",
        expertise: "", // e.g., Full Stack, AI/ML, Marketing
        bio: ""
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem("mentorship_pro_profile", JSON.stringify(formData));
        onRegister();
    };

    return (
        <div className="min-h-screen bg-black text-white p-6 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_20%,rgba(6,182,212,0.1),transparent_50%)]" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl w-full bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 z-10"
            >
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Briefcase className="w-8 h-8 text-cyan-400" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">Professional Registration</h1>
                    <p className="text-gray-400">Offer mentorship, hire talent, and manage secure projects.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Full Name</label>
                            <input
                                required
                                type="text"
                                placeholder="Jane Smith"
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-cyan-500 transition-colors"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Job Title</label>
                            <input
                                required
                                type="text"
                                placeholder="Senior Software Engineer"
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-cyan-500 transition-colors"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Company (Optional)</label>
                            <div className="relative">
                                <Building className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="Tech Corp Inc."
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-cyan-500 transition-colors"
                                    value={formData.company}
                                    onChange={e => setFormData({ ...formData, company: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Location</label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                <input
                                    required
                                    type="text"
                                    placeholder="San Francisco, CA (or Remote)"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-cyan-500 transition-colors"
                                    value={formData.location}
                                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Areas of Expertise</label>
                        <input
                            required
                            type="text"
                            placeholder="Frontend Development, System Design, Career Guidance..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-cyan-500 transition-colors"
                            value={formData.expertise}
                            onChange={e => setFormData({ ...formData, expertise: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Short Bio</label>
                        <textarea
                            required
                            placeholder="I help students bridge the gap between college and industry..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-cyan-500 transition-colors h-24 resize-none"
                            value={formData.bio}
                            onChange={e => setFormData({ ...formData, bio: e.target.value })}
                        />
                    </div>


                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-center justify-center gap-2">
                        Complete Registration <CheckCircle className="w-5 h-5" />
                    </button>

                    <Link href="/real-world-mentorship" className="block text-center text-sm text-gray-500 hover:text-white transition-colors">
                        Cancel and Go Back
                    </Link>
                </form>
            </motion.div>
        </div>
    );
}

function ProfessionalDashboard() {
    return (
        <div className="min-h-screen bg-black text-white p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex justify-between items-center mb-12">
                    <div>
                        <div className="flex gap-4 mb-2 text-sm">
                            <Link href="/real-world-mentorship" className="text-gray-500 hover:text-white transition-colors">
                                &larr; Back to Role Selection
                            </Link>
                            <span className="text-gray-700">|</span>
                            <Link href="/meetup-marketplace" className="text-cyan-500 hover:text-cyan-400 transition-colors">
                                Back to Meet-up Marketplace
                            </Link>
                        </div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
                            Professional Dashboard
                        </h1>
                        <p className="text-gray-400">Find talent, manage projects, and oversee your secure vault.</p>
                    </div>
                    <Link href="/real-world-mentorship/secure-vault" className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg flex items-center gap-2 transition-colors">
                        <Shield className="w-4 h-4 text-green-400" /> Secure Vault
                    </Link>
                </header>

                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-8">
                        {/* Search Engine */}
                        <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Search className="w-5 h-5 text-cyan-400" /> Talent Search Engine
                            </h2>
                            <div className="flex gap-4 mb-8">
                                <input
                                    type="text"
                                    placeholder="Search by skills (e.g., React, Python)..."
                                    className="flex-1 bg-black/40 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 transition-colors"
                                />
                                <button className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-colors">
                                    Search
                                </button>
                            </div>

                            <div className="space-y-4">
                                {/* Mock Result */}
                                <div className="p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/20 transition-colors flex justify-between items-center">
                                    <div>
                                        <h3 className="font-bold text-lg">Alex Johnson</h3>
                                        <p className="text-sm text-gray-400">B.Tech, 3rd Year • React, Node.js</p>
                                    </div>
                                    <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm text-cyan-400 font-medium">
                                        View Profile
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>

                    <aside className="space-y-8">
                        <div className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border border-cyan-500/20 rounded-2xl p-6">
                            <h3 className="font-bold text-lg mb-2 text-cyan-400">Secure Market</h3>
                            <p className="text-sm text-gray-400 mb-4">List your project specifications and assets securely.</p>
                            <Link href="/real-world-mentorship/secure-market" className="block w-full text-center py-2 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-400 rounded-lg transition-colors">
                                Go to Market
                            </Link>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
