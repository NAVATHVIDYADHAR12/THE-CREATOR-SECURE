"use client";

import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, Rocket, Code, Video, MessageSquare, Calendar, CheckCircle, Lock, PlayCircle, Star, DollarSign, User, X, Search } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";

// --- MOCK DATA ---

const MOCK_PROJECT_MENTORS = [
    { id: "pm1", name: "Dr. Alok Verma", expertise: "AI & Machine Learning", charges: "5000", rating: 4.9, bio: "Ph.D. in AI. Guided 50+ successful capstone projects." },
    { id: "pm2", name: "Sarah Jenkins", expertise: "IoT & Robotics", charges: "4500", rating: 4.8, bio: "Hardware specialist. Built automation systems for factories." },
    { id: "pm3", name: "Rahul Deshmukh", expertise: "Blockchain DApps", charges: "6000", rating: 4.7, bio: "Expert in Ethereum and Solana smart contracts." },
    { id: "pm4", name: "Emily Chen", expertise: "App Development (Flutter)", charges: "4000", rating: 4.9, bio: "Published 10+ apps on Play Store & App Store." },
];

const MOCK_STARTUP_MENTORS = [
    { id: "sm1", name: "Vikram Singhania", expertise: "Fundraising & Pitching", type: "Paid", rate: "2000", rating: 5.0, bio: "Angel Investor. Helped startups raise $5M+." },
    { id: "sm2", name: "Anjali Gupta", expertise: "Product Market Fit", type: "Free", rate: "0", rating: 4.8, bio: "Product Manager at BigTech. Mentoring for community giveback." },
    { id: "sm3", name: "David Ross", expertise: "Legal & Compliance", type: "Paid", rate: "1500", rating: 4.6, bio: "Corporate Lawyer for startups." },
    { id: "sm4", name: "Zainab Khan", expertise: "Marketing & Growth", type: "Free", rate: "0", rating: 4.7, bio: "Growth Hacker. Scaled 3 startups to 100k users." },
];

const STARTUP_COURSES = [
    { id: "c1", title: "Idea to MVP in 30 Days", duration: "2h 15m", locked: false }, // Unlocked by default for demo
    { id: "c2", title: "Mastering the Pitch Deck", duration: "1h 45m", locked: true },
    { id: "c3", title: "Legal Basics for Founders", duration: "3h 00m", locked: true },
    { id: "c4", title: "Growth Hacking 101", duration: "4h 20m", locked: true },
];

// --- TOAST COMPONENT ---
const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-green-500 text-black font-bold px-6 py-3 rounded-full shadow-xl z-50 flex items-center gap-2">
        <CheckCircle size={20} /> {message}
    </motion.div>
);

export default function MentorPage() {
    const searchParams = useSearchParams();
    const tabParam = searchParams ? searchParams.get("tab") : null;
    const initialTab = tabParam === "startup" ? "startup" : "project";
    const [activeTab, setActiveTab] = useState<"project" | "startup">(initialTab);

    // --- STATE: MENTORS ---
    const [projectMentors, setProjectMentors] = useState(MOCK_PROJECT_MENTORS);
    const [startupMentors, setStartupMentors] = useState(MOCK_STARTUP_MENTORS);

    // --- STATE: SEARCH ---
    const [projectSearch, setProjectSearch] = useState("");
    const [startupSearch, setStartupSearch] = useState("");

    // --- STATE: MODALS ---
    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [isJoinProjectModalOpen, setIsJoinProjectModalOpen] = useState(false);
    const [isJoinStartupModalOpen, setIsJoinStartupModalOpen] = useState(false);

    const [selectedMentor, setSelectedMentor] = useState<any>(null); // Type loose for simplicity
    const [bookingForm, setBookingForm] = useState({ date: "", time: "", topic: "" });
    const [joinProjectForm, setJoinProjectForm] = useState({ name: "", expertise: "", charges: "", bio: "" });
    const [joinStartupForm, setJoinStartupForm] = useState({ name: "", expertise: "", type: "Free", rate: "0", bio: "" });

    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    // Startup Section States
    const [activeChatMentor, setActiveChatMentor] = useState<any>(null);
    const [chatMessages, setChatMessages] = useState<{ sender: string, text: string }[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [areCoursesUnlocked, setAreCoursesUnlocked] = useState(false);

    // --- INITIALIZATION ---
    useEffect(() => {
        if (typeof window !== "undefined") {
            const savedProjectMentors = localStorage.getItem("project_mentors");
            if (savedProjectMentors) {
                setProjectMentors(JSON.parse(savedProjectMentors));
            } else {
                localStorage.setItem("project_mentors", JSON.stringify(MOCK_PROJECT_MENTORS));
            }

            const savedStartupMentors = localStorage.getItem("startup_mentors");
            if (savedStartupMentors) {
                setStartupMentors(JSON.parse(savedStartupMentors));
            } else {
                localStorage.setItem("startup_mentors", JSON.stringify(MOCK_STARTUP_MENTORS));
            }

            const unlocked = localStorage.getItem("startup_courses_unlocked");
            if (unlocked === "true") setAreCoursesUnlocked(true);
        }
    }, []);

    // --- SEARCH LOGIC ---
    const filteredProjectMentors = projectMentors.filter(mentor => {
        const query = projectSearch.toLowerCase();
        return mentor.name.toLowerCase().includes(query) ||
            mentor.expertise.toLowerCase().includes(query) ||
            mentor.bio.toLowerCase().includes(query);
    });

    const filteredStartupMentors = startupMentors.filter(mentor => {
        const query = startupSearch.toLowerCase();
        return mentor.name.toLowerCase().includes(query) ||
            mentor.expertise.toLowerCase().includes(query) ||
            mentor.bio.toLowerCase().includes(query);
    });


    // --- ACTIONS ---

    const handleJoinProjectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newMentor = {
            id: Date.now().toString(),
            name: joinProjectForm.name,
            expertise: joinProjectForm.expertise,
            charges: joinProjectForm.charges,
            rating: 5.0, // Default rating for new users
            bio: joinProjectForm.bio
        };
        const updated = [newMentor, ...projectMentors];
        setProjectMentors(updated);
        localStorage.setItem("project_mentors", JSON.stringify(updated));
        setIsJoinProjectModalOpen(false);
        setJoinProjectForm({ name: "", expertise: "", charges: "", bio: "" });
        setToastMessage("Registered as Project Mentor! 🎉");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    const handleJoinStartupSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newMentor = {
            id: Date.now().toString(),
            name: joinStartupForm.name,
            expertise: joinStartupForm.expertise,
            type: joinStartupForm.type,
            rate: joinStartupForm.type === "Free" ? "0" : joinStartupForm.rate,
            rating: 5.0,
            bio: joinStartupForm.bio
        };
        const updated = [newMentor, ...startupMentors];
        setStartupMentors(updated);
        localStorage.setItem("startup_mentors", JSON.stringify(updated));
        setIsJoinStartupModalOpen(false);
        setJoinStartupForm({ name: "", expertise: "", type: "Free", rate: "0", bio: "" });
        setToastMessage("Registered as Startup Mentor! 🚀");
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    const handleBookClick = (mentor: any) => {
        setSelectedMentor(mentor);
        setIsBookModalOpen(true);
    };

    const handleConfirmBooking = (e: React.FormEvent) => {
        e.preventDefault();

        // If booking a startup mentor, unlock courses
        if (activeTab === "startup") {
            setAreCoursesUnlocked(true);
            localStorage.setItem("startup_courses_unlocked", "true");
            setToastMessage("Session Booked! Startup Courses Unlocked 🔓");
        } else {
            setToastMessage(`Project Mentoring Booked with ${selectedMentor.name}!`);
        }

        setIsBookModalOpen(false);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
        setBookingForm({ date: "", time: "", topic: "" });
    };

    const openChat = (mentor: any) => {
        setActiveChatMentor(mentor);
        setChatMessages([{ sender: "mentor", text: `Hello! I'm ${mentor.name}. How can I help with your startup journey?` }]);
    };

    const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        setChatMessages([...chatMessages, { sender: "me", text: newMessage }]);
        setNewMessage("");
        setTimeout(() => {
            setChatMessages(prev => [...prev, { sender: "mentor", text: "That's an interesting idea. Let's schedule a call to discuss deeply." }]);
        }, 1200);
    };


    return (
        <div className="min-h-screen bg-black text-white pt-24 px-4 sm:px-8 relative">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">

                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/meetup-marketplace" className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition">
                        <ArrowLeft size={24} />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                            Mentor Marketplace
                        </h1>
                        <p className="text-gray-400">Expert guidance for projects and startups</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex justify-center mb-12">
                    <div className="bg-white/5 p-1 rounded-xl flex gap-2 border border-white/10">
                        <button
                            onClick={() => setActiveTab("project")}
                            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === "project" ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                        >
                            <Code size={20} /> Project Mentoring
                        </button>
                        <button
                            onClick={() => setActiveTab("startup")}
                            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === "startup" ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                        >
                            <Rocket size={20} /> Startup & Entrepreneurship
                        </button>
                    </div>
                </div>

                {/* --- CONTENT: PROJECT MENTORING --- */}
                {activeTab === "project" && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">

                        {/* Title & Action */}
                        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">Build Your Dream Project</h2>
                                <p className="text-gray-400 max-w-2xl">
                                    Get hands-on guidance from technical experts. Pay per project for dedicated support from ideation to deployment.
                                </p>
                            </div>
                            <button
                                onClick={() => setIsJoinProjectModalOpen(true)}
                                className="px-6 py-3 bg-neon-blue text-black font-bold rounded-xl hover:bg-blue-400 transition shadow-lg shadow-blue-500/20 whitespace-nowrap"
                            >
                                Join as Project Mentor
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="relative w-full max-w-xl mx-auto mb-8">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                            <input
                                type="text"
                                value={projectSearch}
                                onChange={(e) => setProjectSearch(e.target.value)}
                                placeholder="Search by Name, Expertise (e.g. AI), or Skills..."
                                className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-12 pr-6 text-white outline-none focus:border-cyan-500 focus:bg-white/10 transition shadow-xl"
                            />
                        </div>

                        {/* Results Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredProjectMentors.length > 0 ? filteredProjectMentors.map(mentor => (
                                <div key={mentor.id} className="bg-zinc-900 border border-white/10 rounded-2xl p-6 group hover:border-cyan-500/50 transition relative overflow-hidden">
                                    <div className="absolute top-0 right-0 bg-cyan-500/20 text-cyan-400 text-xs font-bold px-3 py-1 rounded-bl-xl">
                                        Verified
                                    </div>
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-xl font-bold mb-4">
                                        {mentor.name[0]}
                                    </div>
                                    <h3 className="text-xl font-bold text-white">{mentor.name}</h3>
                                    <p className="text-cyan-400 text-sm font-bold mb-2">{mentor.expertise}</p>
                                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">"{mentor.bio}"</p>

                                    <div className="flex items-center justify-between border-t border-white/10 pt-4 mb-4">
                                        <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
                                            <Star size={14} fill="currentColor" /> {mentor.rating}
                                        </div>
                                        <div className="text-white font-bold text-lg">
                                            ₹{mentor.charges} <span className="text-xs text-gray-500 font-normal">/project</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleBookClick(mentor)}
                                        className="w-full py-3 bg-white/10 hover:bg-cyan-500 hover:text-black text-white font-bold rounded-xl transition flex items-center justify-center gap-2"
                                    >
                                        Start Project
                                    </button>
                                </div>
                            )) : (
                                <div className="col-span-full text-center py-20 bg-white/5 rounded-3xl border border-white/10 border-dashed">
                                    <p className="text-gray-400 text-lg">No mentors found matching your search.</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}


                {/* --- CONTENT: STARTUP MENTORING --- */}
                {activeTab === "startup" && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-12">

                        {/* Title & Action */}
                        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">Launch Your Startup</h2>
                                <p className="text-gray-400 max-w-2xl">
                                    Connect with investors, founders, and industry leaders. Book a session to unlock our premium Startup Course Library.
                                </p>
                            </div>
                            <button
                                onClick={() => setIsJoinStartupModalOpen(true)}
                                className="px-6 py-3 bg-neon-purple text-white font-bold rounded-xl hover:bg-purple-600 transition shadow-lg shadow-purple-500/20 whitespace-nowrap"
                            >
                                Join as Startup Mentor
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="relative w-full max-w-xl mx-auto">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                            <input
                                type="text"
                                value={startupSearch}
                                onChange={(e) => setStartupSearch(e.target.value)}
                                placeholder="Search by Name, Role (e.g. Investor), or Skills..."
                                className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-12 pr-6 text-white outline-none focus:border-purple-500 focus:bg-white/10 transition shadow-xl"
                            />
                        </div>

                        {/* Mentors Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {filteredStartupMentors.length > 0 ? filteredStartupMentors.map(mentor => (
                                <div key={mentor.id} className="bg-zinc-900 border border-white/10 rounded-2xl p-6 group hover:border-pink-500/50 transition">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-xl font-bold">
                                            {mentor.name[0]}
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${mentor.type === "Free" ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                                            {mentor.type}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-white">{mentor.name}</h3>
                                    <p className="text-pink-400 text-sm font-bold mb-2">{mentor.expertise}</p>
                                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">"{mentor.bio}"</p>

                                    <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm mb-4">
                                        <Star size={14} fill="currentColor" /> {mentor.rating}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => openChat(mentor)}
                                            className="py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg border border-white/10 flex items-center justify-center gap-2 text-sm"
                                        >
                                            <MessageSquare size={16} /> Chat
                                        </button>
                                        <button
                                            onClick={() => handleBookClick(mentor)}
                                            className="py-2 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg flex items-center justify-center gap-2 text-sm"
                                        >
                                            <Calendar size={16} /> Book
                                        </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="col-span-full text-center py-20 bg-white/5 rounded-3xl border border-white/10 border-dashed">
                                    <p className="text-gray-400 text-lg">No startup mentors found matching your search.</p>
                                </div>
                            )}
                        </div>

                        {/* Course Video Section */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mt-12">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-3 bg-red-500/20 rounded-lg text-red-500">
                                    <Video size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Startup Development Course</h2>
                                    <p className="text-gray-400">Exclusive video content unlocks after your first mentor booking.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {STARTUP_COURSES.map((course, index) => (
                                    <div key={course.id} className={`relative bg-black border border-white/10 rounded-xl overflow-hidden group ${(!areCoursesUnlocked && index > 0) ? "opacity-50" : "hover:border-red-500/50"}`}>
                                        <div className="aspect-video bg-zinc-800 flex items-center justify-center relative">
                                            {(!areCoursesUnlocked && index > 0) ? (
                                                <Lock className="text-gray-500 w-12 h-12" />
                                            ) : (
                                                <PlayCircle className="text-white w-12 h-12 opacity-80 group-hover:scale-110 transition" />
                                            )}
                                            {/* Dummy Thumbnail Gradient */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
                                            <span className="absolute bottom-2 right-2 text-xs font-bold bg-black/60 px-2 py-1 rounded text-white border border-white/10">
                                                {course.duration}
                                            </span>
                                        </div>
                                        <div className="p-4">
                                            <h4 className="font-bold text-white text-sm line-clamp-1">{course.title}</h4>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {(!areCoursesUnlocked && index > 0) ? "Book a mentor to unlock" : "Watch Now"}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </motion.div>
                )}

                {/* --- MODALS --- */}

                {/* JOIN PROJECT MENTOR MODAL */}
                <AnimatePresence>
                    {isJoinProjectModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0f0f0f] border border-white/10 w-full max-w-lg rounded-2xl p-6 relative">
                                <button onClick={() => setIsJoinProjectModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
                                <h3 className="text-2xl font-bold text-white mb-6">Join as Project Mentor</h3>
                                <form onSubmit={handleJoinProjectSubmit} className="space-y-4">
                                    <input required placeholder="Full Name" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500" value={joinProjectForm.name} onChange={e => setJoinProjectForm({ ...joinProjectForm, name: e.target.value })} />
                                    <input required placeholder="Expertise (e.g. AI, IoT, Web3)" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500" value={joinProjectForm.expertise} onChange={e => setJoinProjectForm({ ...joinProjectForm, expertise: e.target.value })} />
                                    <input required type="number" placeholder="Charges per Project (₹)" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500" value={joinProjectForm.charges} onChange={e => setJoinProjectForm({ ...joinProjectForm, charges: e.target.value })} />
                                    <textarea required placeholder="Bio & Experience" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-cyan-500 h-24" value={joinProjectForm.bio} onChange={e => setJoinProjectForm({ ...joinProjectForm, bio: e.target.value })} />
                                    <button type="submit" className="w-full py-3 bg-neon-blue text-black font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/20 transition">
                                        Register
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* JOIN STARTUP MENTOR MODAL */}
                <AnimatePresence>
                    {isJoinStartupModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0f0f0f] border border-white/10 w-full max-w-lg rounded-2xl p-6 relative">
                                <button onClick={() => setIsJoinStartupModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
                                <h3 className="text-2xl font-bold text-white mb-6">Join as Startup Mentor</h3>
                                <form onSubmit={handleJoinStartupSubmit} className="space-y-4">
                                    <input required placeholder="Full Name" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500" value={joinStartupForm.name} onChange={e => setJoinStartupForm({ ...joinStartupForm, name: e.target.value })} />
                                    <div className="grid grid-cols-2 gap-4">
                                        <select className="bg-zinc-900 border border-white/10 rounded-lg p-3 text-white" value={joinStartupForm.type} onChange={e => setJoinStartupForm({ ...joinStartupForm, type: e.target.value })}>
                                            <option value="Free">Free</option>
                                            <option value="Paid">Paid</option>
                                        </select>
                                        <input disabled={joinStartupForm.type === "Free"} type="number" placeholder="Rate (₹)" className={`w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500 ${joinStartupForm.type === "Free" ? "opacity-50 cursor-not-allowed" : ""}`} value={joinStartupForm.rate} onChange={e => setJoinStartupForm({ ...joinStartupForm, rate: e.target.value })} />
                                    </div>
                                    <input required placeholder="Expertise (e.g. Fundraising, Marketing)" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500" value={joinStartupForm.expertise} onChange={e => setJoinStartupForm({ ...joinStartupForm, expertise: e.target.value })} />
                                    <textarea required placeholder="Bio & Experience" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500 h-24" value={joinStartupForm.bio} onChange={e => setJoinStartupForm({ ...joinStartupForm, bio: e.target.value })} />
                                    <button type="submit" className="w-full py-3 bg-neon-purple text-white font-bold rounded-lg hover:shadow-lg hover:shadow-purple-500/20 transition">
                                        Register
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Booking Modal */}
                <AnimatePresence>
                    {isBookModalOpen && selectedMentor && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0f0f0f] border border-white/10 w-full max-w-md rounded-2xl p-6 relative">
                                <button onClick={() => setIsBookModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><ArrowLeft size={20} className="rotate-180" /></button> {/* Using ArrowLeft as mock close or just X */}
                                <h3 className="text-xl font-bold text-white mb-2">Book Session with {selectedMentor.name}</h3>
                                <p className="text-gray-400 text-sm mb-6">
                                    {activeTab === "project" ? `Start your project in ${selectedMentor.expertise} for ₹${selectedMentor.charges}.` : `Free or Paid Session for ${selectedMentor.expertise}.`}
                                </p>

                                <form onSubmit={handleConfirmBooking} className="space-y-4">
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Date</label>
                                        <input required type="date" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500" value={bookingForm.date} onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Time</label>
                                        <input required type="time" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500" value={bookingForm.time} onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Topic / Requirement</label>
                                        <textarea required placeholder="Briefly describe what you need support with..." className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-500 h-24" value={bookingForm.topic} onChange={e => setBookingForm({ ...bookingForm, topic: e.target.value })} />
                                    </div>
                                    <button type="submit" className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-purple-500/20 transition">
                                        Confirm Booking
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Chat Overlay */}
                <AnimatePresence>
                    {activeChatMentor && (
                        <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="fixed bottom-0 right-4 w-80 sm:w-96 bg-[#0f0f0f] border border-white/10 rounded-t-2xl shadow-2xl z-50 flex flex-col h-[500px]">
                            <div className="p-4 bg-zinc-900 border-b border-white/10 rounded-t-2xl flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                                        {activeChatMentor.name[0]}
                                    </div>
                                    <h4 className="font-bold text-white text-sm">{activeChatMentor.name}</h4>
                                </div>
                                <button onClick={() => setActiveChatMentor(null)} className="text-gray-400 hover:text-white">✕</button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50">
                                {chatMessages.map((msg, i) => (
                                    <div key={i} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                                        <div className={`max-w-[80%] p-3 rounded-xl text-sm ${msg.sender === "me" ? "bg-purple-500 text-white" : "bg-white/10 text-white"}`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <form onSubmit={sendMessage} className="p-3 bg-zinc-900 border-t border-white/10 flex gap-2">
                                <input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Type a message..." className="flex-1 bg-black border border-white/10 rounded-full py-2 px-4 text-white text-sm outline-none focus:border-purple-500" />
                                <button type="submit" className="p-2 bg-purple-500 text-white rounded-full hover:bg-purple-600"><MessageSquare size={16} /></button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Toast Notification */}
                <AnimatePresence>
                    {showToast && <Toast message={toastMessage} onClose={() => setShowToast(false)} />}
                </AnimatePresence>

            </div>
        </div>
    );
}
