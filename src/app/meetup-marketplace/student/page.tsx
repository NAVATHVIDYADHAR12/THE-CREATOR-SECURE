"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Palette,
    BookOpen,
    Users,
    Briefcase,
    PenTool,
    Video,
    ChevronRight,
    ArrowLeft,
    Lock
} from "lucide-react";
import Link from "next/link";
import CreativeProjects from "@/components/marketplace/student/CreativeProjects";
import NoteStore from "@/components/marketplace/student/NoteStore";
import SeniorConnect from "@/components/marketplace/student/SeniorConnect";
import InternshipConnect from "@/components/marketplace/student/InternshipConnect";
import WorkExchange from "@/components/marketplace/student/WorkExchange";
import PeerTutor from "@/components/marketplace/student/PeerTutor";

// Placeholder Components for sections not yet fully detailed

// Placeholder Components for sections not yet fully detailed



const StudentAgency = () => (
    <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10">
        <Briefcase className="w-16 h-16 mx-auto text-green-400 mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">Student Agency Services</h3>
        <p className="text-gray-400 max-w-lg mx-auto mb-8">
            Start your own student agency or join one to gain real-world experience.
            Offer services like marketing, dev, design, and more.
        </p>
        <div className="flex gap-4 justify-center">
            <Link href="/meetup-marketplace/startup?tab=Agency&action=register" className="px-6 py-3 bg-green-500 text-black rounded-lg font-bold hover:bg-green-600 transition">
                Start Agency
            </Link>
            <Link href="/meetup-marketplace/startup?tab=Agency" className="px-6 py-3 bg-white/10 text-white rounded-lg font-bold border border-white/20 hover:bg-white/20 transition">
                Find Agencies
            </Link>
            <Link href="/connect/agency/secure-demo" className="px-6 py-3 bg-cyan-600 text-white rounded-lg font-bold hover:bg-cyan-500 transition shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center gap-2">
                <Lock className="w-4 h-4" /> SecureShare
            </Link>
        </div>
    </div>
);


const RealWorldMentoring = () => (
    <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10">
        <Users className="w-16 h-16 mx-auto text-orange-400 mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">Real World Mentoring</h3>
        <p className="text-gray-400 max-w-lg mx-auto mb-8">
            Connect with working professionals for hands-on mentorship.
            Work on practical, real-world projects to build your portfolio.
        </p>
        <div className="flex gap-4 justify-center">
            <Link href="/real-world-mentorship" className="px-6 py-3 bg-orange-500 text-black rounded-lg font-bold hover:bg-orange-600 transition">
                List your skill
            </Link>
            <Link href="/real-world-mentorship/student" className="px-6 py-3 bg-white/10 text-white rounded-lg font-bold border border-white/20 hover:bg-white/20 transition">
                Search experience
            </Link>
        </div>
    </div>
);


const tabs = [
    { id: "projects", label: "Creative Projects", icon: Palette, component: CreativeProjects, color: "text-pink-400" },
    { id: "notes", label: "Note Store", icon: BookOpen, component: NoteStore, color: "text-blue-400" },
    { id: "seniors", label: "Senior Connect", icon: Users, component: SeniorConnect, color: "text-purple-400" },
    { id: "internships", label: "Internships", icon: Briefcase, component: InternshipConnect, color: "text-cyan-400" },
    { id: "work", label: "Work Exchange", icon: PenTool, component: WorkExchange, color: "text-yellow-400" },
    { id: "tutor", label: "Peer Tutor", icon: Video, component: PeerTutor, color: "text-red-400" },
    { id: "agency", label: "Agency & Experience", icon: Briefcase, component: StudentAgency, color: "text-green-400" },
    { id: "mentoring", label: "Real World Mentoring", icon: Users, component: RealWorldMentoring, color: "text-orange-400" },
];

export default function StudentMarketplace() {
    const [activeTab, setActiveTab] = useState("projects");

    return (
        <div className="min-h-screen bg-black text-white pt-20 px-4 sm:px-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-12">
                <Link href="/meetup-marketplace" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
                    <ArrowLeft size={18} /> Back to Role Selection
                </Link>
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <span>Marketplace</span>
                    <ChevronRight size={14} />
                    <span className="text-neon-cyan">Student Space</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                    Student <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">Market Place</span>
                </h1>
                <p className="text-gray-400 max-w-2xl">
                    The ultimate ecosystem for students to collaborate, earn, learn, and grow.
                    Access creative projects, notes, mentorship, and work opportunities.
                </p>
            </div>

            {/* Tabs Navigation */}
            <div className="max-w-7xl mx-auto mb-8 overflow-x-auto pb-4 scrollbar-hide">
                <div className="flex space-x-2 min-w-max">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`
                        px-6 py-3 rounded-full flex items-center gap-2 font-medium transition-all duration-300
                        ${activeTab === tab.id
                                    ? "bg-white/10 border border-white/20 text-white shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"}
                    `}
                        >
                            <tab.icon size={18} className={activeTab === tab.id ? tab.color : ""} />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto pb-20">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        {tabs.map((tab) => (
                            activeTab === tab.id && <tab.component key={tab.id} />
                        ))}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
