"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
    GraduationCap,
    BookOpen,
    Users,
    Briefcase,
    Rocket,
    Calendar,
    Building2,
    UserPlus
} from "lucide-react";

const roles = [
    { id: "mentorship", label: "Real World Mentoring", icon: Users, href: "/real-world-mentorship", color: "from-cyan-400 to-blue-600", desc: "For Students & Professionals to connect." },
    { id: "student", label: "Student", icon: GraduationCap, href: "/meetup-marketplace/student", color: "from-blue-400 to-cyan-500", desc: "Access projects, notes, and mentorship." },
    { id: "teacher", label: "Teacher", icon: BookOpen, href: "/meetup-marketplace/teacher", color: "from-green-400 to-emerald-500", desc: "Share knowledge and find opportunities." },
    { id: "mentor", label: "Mentor", icon: Users, href: "/meetup-marketplace/mentor", color: "from-purple-400 to-pink-500", desc: "Guide the next generation." },
    { id: "professional", label: "Working Professional", icon: Briefcase, href: "/real-world-mentorship", color: "from-orange-400 to-red-500", desc: "Network and find talent." },
    { id: "startup", label: "Start-up Owner", icon: Rocket, href: "/meetup-marketplace/startup", color: "from-indigo-400 to-violet-500", desc: "Connect with investors and partners." },
    { id: "organizer", label: "Organizer", icon: Calendar, href: "/meetup-marketplace/organizer", color: "from-teal-400 to-cyan-500", desc: "Manage and promote events." },
    { id: "businessman", label: "Businessman", icon: Building2, href: "/meetup-marketplace/businessman", color: "from-yellow-400 to-amber-500", desc: "Explore business opportunities." },
    { id: "senior", label: "Senior", icon: UserPlus, href: "/meetup-marketplace/senior-connect", color: "from-rose-400 to-red-500", desc: "Connect with juniors and alumni." },
    { id: "junior", label: "Junior", icon: Users, href: "/meetup-marketplace/junior-connect", color: "from-lime-400 to-green-500", desc: "Find mentors and seniors." },
];

export default function MeetupMarketplaceRoleSelection() {
    return (
        <div className="min-h-screen bg-black text-white pt-24 px-4 sm:px-8 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-purple/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-cyan/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 1, y: 0 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan via-white to-neon-purple mb-4">
                        Meet-up Market Place
                    </h1>
                    <p className="text-xl text-gray-400">
                        Select your role to enter the ecosystem
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {roles.map((role, index) => (
                        <Link key={role.id} href={role.href}>
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.05, translateY: -5 }}
                                className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl h-full flex flex-col justify-between group hover:border-white/30 transition-all duration-300 relative overflow-hidden"
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${role.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

                                <div className="relative z-10">
                                    <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${role.color} flex items-center justify-center mb-4 shadow-lg`}>
                                        <role.icon className="text-white" size={28} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">{role.label}</h3>
                                    <p className="text-sm text-gray-400">{role.desc}</p>
                                </div>

                                <div className="mt-4 flex items-center text-sm font-medium text-gray-300 group-hover:text-white transition-colors">
                                    <span>Enter Space</span>
                                    <svg className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                </div>
                            </motion.div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
