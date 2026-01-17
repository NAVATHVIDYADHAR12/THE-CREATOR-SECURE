"use client";

import React, { useState, useEffect } from "react";
import {
    User, BookOpen, Link as LinkIcon, Briefcase,
    Send, CheckCircle, GraduationCap, Github, Linkedin
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function StudentMentorshipPage() {
    const [isRegistered, setIsRegistered] = useState(false);

    // Check registration status on mount
    useEffect(() => {
        const stored = localStorage.getItem("mentorship_student_profile");
        if (stored) setIsRegistered(true);
    }, []);

    if (isRegistered) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl text-center max-w-md">
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-8 h-8 text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">Registration Successful!</h2>
                    <p className="text-gray-400 mb-8">
                        Thank you for registering as a Student. We are finding the best mentors for you.
                    </p>
                    <Link href="/real-world-mentorship" className="block w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors">
                        Back to Role Selection
                    </Link>
                </div>
            </div>
        );
    }

    return <StudentRegistration onRegister={() => setIsRegistered(true)} />;
}

function StudentRegistration({ onRegister }: { onRegister: () => void }) {
    const [formData, setFormData] = useState({
        name: "",
        college: "",
        year: "1st Year",
        degree: "B.Tech",
        skills: "",
        github: "",
        linkedin: "",
        portfolio: "",
        experienceLevel: "Fresher",
        experienceDetails: ""
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem("mentorship_student_profile", JSON.stringify(formData));
        onRegister();
    };

    return (
        <div className="min-h-screen bg-black text-white p-6 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_20%,rgba(147,51,234,0.1),transparent_50%)]" />
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_80%,rgba(6,182,212,0.1),transparent_50%)]" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl w-full bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 z-10"
            >
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <GraduationCap className="w-8 h-8 text-purple-400" />
                    </div>
                    <h1 className="text-3xl font-bold mb-2">Student Registration</h1>
                    <p className="text-gray-400">Join the Real World Mentoring program to kickstart your career.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                <input
                                    required
                                    type="text"
                                    placeholder="John Doe"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-purple-500 transition-colors"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">College Name</label>
                            <div className="relative">
                                <BookOpen className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                <input
                                    required
                                    type="text"
                                    placeholder="Institute of Technology"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-purple-500 transition-colors"
                                    value={formData.college}
                                    onChange={e => setFormData({ ...formData, college: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Current Year</label>
                            <select
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-purple-500 transition-colors appearance-none"
                                value={formData.year}
                                onChange={e => setFormData({ ...formData, year: e.target.value })}
                            >
                                <option>1st Year</option>
                                <option>2nd Year</option>
                                <option>3rd Year</option>
                                <option>4th Year</option>
                                <option>Graduated</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Degree</label>
                            <select
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-purple-500 transition-colors appearance-none"
                                value={formData.degree}
                                onChange={e => setFormData({ ...formData, degree: e.target.value })}
                            >
                                <option>B.Tech</option>
                                <option>B.Sc</option>
                                <option>B.Sc Honors</option>
                                <option>BCA</option>
                                <option>Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Skill Sets (comma separated)</label>
                        <textarea
                            required
                            placeholder="React, Node.js, Python, UI Design..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-purple-500 transition-colors h-24 resize-none"
                            value={formData.skills}
                            onChange={e => setFormData({ ...formData, skills: e.target.value })}
                        />
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">LinkedIn Profile</label>
                            <div className="relative">
                                <Linkedin className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                <input
                                    type="url"
                                    placeholder="https://linkedin.com/in/..."
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-purple-500 transition-colors text-sm"
                                    value={formData.linkedin}
                                    onChange={e => setFormData({ ...formData, linkedin: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">GitHub Profile</label>
                            <div className="relative">
                                <Github className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                <input
                                    type="url"
                                    placeholder="https://github.com/..."
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-purple-500 transition-colors text-sm"
                                    value={formData.github}
                                    onChange={e => setFormData({ ...formData, github: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Portfolio/Resume</label>
                            <div className="relative">
                                <LinkIcon className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                                <input
                                    type="url"
                                    placeholder="https://myportfolio.com"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-purple-500 transition-colors text-sm"
                                    value={formData.portfolio}
                                    onChange={e => setFormData({ ...formData, portfolio: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Experience Level</label>
                        <select
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-purple-500 transition-colors appearance-none"
                            value={formData.experienceLevel}
                            onChange={e => setFormData({ ...formData, experienceLevel: e.target.value })}
                        >
                            <option>Fresher</option>
                            <option>1-2 Years (Internships)</option>
                            <option>Freelancer</option>
                        </select>
                    </div>

                    {formData.experienceLevel !== "Fresher" && (
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Brief Experience Details</label>
                            <textarea
                                placeholder="Describe your past internships or freelance projects..."
                                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-purple-500 transition-colors h-24 resize-none"
                                value={formData.experienceDetails}
                                onChange={e => setFormData({ ...formData, experienceDetails: e.target.value })}
                            />
                        </div>
                    )}


                    <button type="submit" className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] flex items-center justify-center gap-2">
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

import { AdvancedChat } from "@/components/real-world-mentorship/AdvancedChat";
import { SecureVideoCall } from "@/components/real-world-mentorship/SecureVideoCall";

function StudentDashboard() {
    const [showChat, setShowChat] = useState(false);
    const [showVideo, setShowVideo] = useState(false);
    const [activeMentor, setActiveMentor] = useState<any>(null);

    // Mock Mentor Data
    const mockMentor = {
        id: "mentor_1",
        name: "Dr. Emily Chen",
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80",
        role: "Senior AI Researcher"
    };

    const handleOpenChat = () => {
        setActiveMentor(mockMentor);
        setShowChat(true);
    };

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
                            <Link href="/meetup-marketplace" className="text-purple-400 hover:text-purple-300 transition-colors">
                                Back to Meet-up Marketplace
                            </Link>
                        </div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                            Student Dashboard
                        </h1>
                        <p className="text-gray-400">Manage your mentorships, projects, and secure assets.</p>
                    </div>
                </header>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Placeholder for future features */}
                    <div className="md:col-span-2 space-y-8">
                        <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <Briefcase className="w-5 h-5 text-purple-400" /> Available Projects
                            </h2>
                            <p className="text-gray-500 text-sm">Connect with working professionals to see projects here.</p>

                            {/* Mock Project / Mentor Card for Demo */}
                            <div className="mt-6 bg-white/5 border border-white/10 rounded-xl p-4 flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <img src={mockMentor.avatar} alt={mockMentor.name} className="w-12 h-12 rounded-full object-cover" />
                                    <div>
                                        <h3 className="font-bold">{mockMentor.name}</h3>
                                        <p className="text-xs text-gray-400">{mockMentor.role}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={handleOpenChat} className="p-2 bg-purple-600/20 text-purple-400 rounded-lg hover:bg-purple-600/30 transition-colors">
                                        <Send size={20} />
                                    </button>
                                    <button onClick={() => { setActiveMentor(mockMentor); setShowVideo(true); }} className="p-2 bg-cyan-600/20 text-cyan-400 rounded-lg hover:bg-cyan-600/30 transition-colors">
                                        <div className="w-5 h-5" /> {/* Placeholder icon if Video import fails, but handled below */}
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" ry="2" /></svg>
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>

                    <aside className="space-y-8">
                        <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                            <div className="space-y-3">
                                <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors text-left px-4 flex items-center gap-2">
                                    <User className="w-4 h-4" /> Edit Profile
                                </button>
                                <button onClick={handleOpenChat} className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors text-left px-4 flex items-center gap-2">
                                    <Send className="w-4 h-4" /> Messages
                                </button>
                            </div>
                        </section>
                    </aside>
                </div>
            </div>

            {/* Overlays */}
            <AnimatePresence>
                {showChat && activeMentor && (
                    <AdvancedChat
                        user={activeMentor}
                        onClose={() => setShowChat(false)}
                        onVideoStart={() => { setShowChat(false); setShowVideo(true); }}
                    />
                )}
                {showVideo && activeMentor && (
                    <SecureVideoCall
                        user={activeMentor}
                        onClose={() => setShowVideo(false)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
