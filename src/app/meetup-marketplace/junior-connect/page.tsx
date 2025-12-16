"use client";

import React, { useState, useEffect, useRef } from "react";
import Navbar from "@/components/Navbar";
import AIBot from "@/components/AIBot";
import Link from "next/link";
import { Search, Filter, MessageSquare, UserPlus, UserCheck, Star, GraduationCap, Building2, MapPin, X, Send, MoreVertical, Shield, ChevronDown, ChevronUp, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Junior } from "@/lib/juniors-db";

// Mock Chat Message Type
interface ChatMessage {
    id: string;
    sender: "me" | "junior";
    text: string;
    time: string;
}

export default function JuniorConnectPage() {
    const [juniors, setJuniors] = useState<Junior[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters & Search State
    const [searchName, setSearchName] = useState("");
    const [searchCollege, setSearchCollege] = useState("");

    // Sidebar Filters
    const [searchStream, setSearchStream] = useState("");
    const [selectedYears, setSelectedYears] = useState<string[]>([]);
    const [selectedDegrees, setSelectedDegrees] = useState<string[]>([]);

    // UI States
    const [viewMode, setViewMode] = useState<"explore" | "following">("explore");
    const [selectedJunior, setSelectedJunior] = useState<Junior | null>(null);
    const [activeChat, setActiveChat] = useState<Junior | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const chatScrollRef = useRef<HTMLDivElement>(null);

    // Fetch Juniors
    const fetchJuniors = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchName) params.append("name", searchName);
            if (searchCollege) params.append("college", searchCollege);
            if (searchStream) params.append("stream", searchStream);

            const res = await fetch(`/api/junior-connect?${params.toString()}`);
            let data: Junior[] = await res.json();

            // Client-side filtering for Checkboxes
            if (selectedYears.length > 0) {
                data = data.filter(s => selectedYears.includes(s.year));
            }
            if (selectedDegrees.length > 0) {
                data = data.filter(s => selectedDegrees.includes(s.degree));
            }

            setJuniors(data);
        } catch (error) {
            console.error("Failed to fetch juniors", error);
        } finally {
            setLoading(false);
        }
    };

    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchJuniors();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchName, searchCollege, searchStream, selectedYears, selectedDegrees]);

    // Chat Logic
    useEffect(() => {
        if (activeChat) {
            setChatMessages([
                { id: "1", sender: "junior", text: `Hi! I saw you are a senior in ${activeChat.stream}. I'd love some guidance!`, time: "10:00 AM" }
            ]);
        }
    }, [activeChat]);

    useEffect(() => {
        if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
    }, [chatMessages]);

    const handleSendMessage = () => {
        if (!newMessage.trim()) return;

        const msg: ChatMessage = {
            id: Date.now().toString(),
            sender: "me",
            text: newMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setChatMessages(prev => [...prev, msg]);
        setNewMessage("");

        // Mock Reply
        setTimeout(() => {
            setChatMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                sender: "junior",
                text: "Thank you so much! That's really helpful.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }, 2000);
    };

    const handleFollow = async (id: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        try {
            const res = await fetch("/api/junior-connect/follow", {
                method: "POST",
                body: JSON.stringify({ id }),
                headers: { "Content-Type": "application/json" }
            });
            const data = await res.json();
            if (data.success) {
                setJuniors(prev => prev.map(s =>
                    s.id === id ? { ...s, isFollowed: !s.isFollowed } : s
                ));
                if (selectedJunior?.id === id) {
                    setSelectedJunior(prev => prev ? { ...prev, isFollowed: !prev.isFollowed } : null);
                }
            }
        } catch (error) {
            alert("Action failed");
        }
    };

    const toggleArrayItem = (item: string, setFn: React.Dispatch<React.SetStateAction<string[]>>) => {
        setFn(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
    };

    return (
        <main className="min-h-screen bg-black text-white selection:bg-neon-lime selection:text-black font-sans">
            <Navbar />
            <AIBot />

            <div className="pt-24 px-4 pb-20 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">

                {/* --- Sidebar Filters --- */}
                <aside className="w-full lg:w-72 shrink-0 space-y-8">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-6 sticky top-24 backdrop-blur-md">
                        <div className="flex items-center gap-2 mb-6 text-neon-lime border-b border-white/10 pb-4">
                            <Filter size={20} />
                            <h2 className="font-bold text-lg">Filters</h2>
                        </div>

                        {/* Stream Search */}
                        <div className="mb-8">
                            <label className="block text-sm font-bold text-gray-300 mb-3">Stream / Branch</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                                <input
                                    type="text"
                                    placeholder="Search Stream (e.g. CSE)..."
                                    value={searchStream}
                                    onChange={(e) => setSearchStream(e.target.value)}
                                    className="w-full bg-black/50 border border-white/20 rounded-lg py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-neon-lime transition-colors"
                                />
                            </div>
                        </div>

                        {/* Year Checkboxes */}
                        <div className="mb-8">
                            <label className="block text-sm font-bold text-gray-300 mb-3">Year</label>
                            <div className="space-y-2">
                                {["1st Year", "2nd Year", "3rd Year", "4th Year"].map(year => (
                                    <label key={year} className="flex items-center gap-3 cursor-pointer group">
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedYears.includes(year) ? "bg-neon-lime border-neon-lime" : "border-gray-600 group-hover:border-neon-lime"}`}>
                                            {selectedYears.includes(year) && <X size={12} className="text-black rotate-45" />}
                                        </div>
                                        <input
                                            type="checkbox"
                                            className="hidden"
                                            checked={selectedYears.includes(year)}
                                            onChange={() => toggleArrayItem(year, setSelectedYears)}
                                        />
                                        <span className={`text-sm ${selectedYears.includes(year) ? "text-white" : "text-gray-400 group-hover:text-gray-300"}`}>{year}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Degree Checkboxes */}
                        <div>
                            <label className="block text-sm font-bold text-gray-300 mb-3">Degree</label>
                            <div className="space-y-2">
                                {["B.Tech", "M.Tech", "B.Sc", "MBA", "B.Des"].map(degree => (
                                    <label key={degree} className="flex items-center gap-3 cursor-pointer group">
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedDegrees.includes(degree) ? "bg-neon-purple border-neon-purple" : "border-gray-600 group-hover:border-neon-purple"}`}>
                                            {selectedDegrees.includes(degree) && <X size={12} className="text-black rotate-45" />}
                                        </div>
                                        <input
                                            type="checkbox"
                                            className="hidden"
                                            checked={selectedDegrees.includes(degree)}
                                            onChange={() => toggleArrayItem(degree, setSelectedDegrees)}
                                        />
                                        <span className={`text-sm ${selectedDegrees.includes(degree) ? "text-white" : "text-gray-400 group-hover:text-gray-300"}`}>{degree}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* --- Main Content --- */}
                <div className="flex-1">
                    <Link href="/meetup-marketplace" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
                        <ArrowLeft size={18} /> Back to Role Selection
                    </Link>
                    <div className="mb-8 space-y-4">
                        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-neon-lime via-white to-gray-400 bg-clip-text text-transparent">
                            Junior Connect
                        </h1>
                        <p className="text-gray-400 text-lg max-w-2xl">
                            Find energetic aspirants and juniors. Mentor them, guide their projects, or find team members.
                        </p>

                        {/* Search Bars */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <div className="relative group">
                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-neon-lime transition-colors" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search by College Name..."
                                    value={searchCollege}
                                    onChange={(e) => setSearchCollege(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-neon-lime focus:bg-white/10 transition-all font-medium"
                                />
                            </div>
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-neon-lime transition-colors" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search Junior by Name..."
                                    value={searchName}
                                    onChange={(e) => setSearchName(e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-neon-lime focus:bg-white/10 transition-all font-medium"
                                />
                            </div>
                        </div>

                        {/* View Toggles */}
                        <div className="flex gap-4 mt-8 border-b border-white/10 pb-4">
                            <button
                                onClick={() => setViewMode("explore")}
                                className={`px-6 py-2 rounded-full font-bold transition-all ${viewMode === "explore" ? "bg-neon-lime text-black" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
                            >
                                Explore
                            </button>
                            <button
                                onClick={() => setViewMode("following")}
                                className={`px-6 py-2 rounded-full font-bold transition-all ${viewMode === "following" ? "bg-neon-purple text-white" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
                            >
                                Following ({juniors.filter(j => j.isFollowed).length})
                            </button>
                        </div>
                    </div>

                    {/* Results Grid */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-lime"></div>
                            <p className="text-gray-500 animate-pulse">Finding juniors...</p>
                        </div>
                    ) : (viewMode === "following" ? juniors.filter(j => j.isFollowed) : juniors).length === 0 ? (
                        <div className="text-center py-20 text-gray-500 border border-white/5 rounded-xl bg-white/5 flex flex-col items-center gap-4">
                            <Search size={48} className="opacity-20" />
                            <div>
                                <p className="text-lg font-bold text-gray-400">
                                    {viewMode === "following" ? "You aren't following anyone yet" : "No juniors found"}
                                </p>
                                <p className="text-sm">
                                    {viewMode === "following" ? "Explore and connect with juniors to see them here." : "Try adjusting your filters or search terms."}
                                </p>
                            </div>
                            {viewMode === "explore" && (
                                <button onClick={() => { setSearchName(""); setSearchCollege(""); setSearchStream(""); setSelectedYears([]); setSelectedDegrees([]) }} className="text-neon-lime hover:underline mt-2">Clear all filters</button>
                            )}
                            {viewMode === "following" && (
                                <button onClick={() => setViewMode("explore")} className="text-neon-lime hover:underline mt-2">Go to Explore</button>
                            )}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            <AnimatePresence>
                                {(viewMode === "following" ? juniors.filter(j => j.isFollowed) : juniors).map((junior) => (
                                    <motion.div
                                        key={junior.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        layout
                                        onClick={() => setSelectedJunior(junior)}
                                        className="bg-zinc-900/50 border border-white/10 rounded-2xl overflow-hidden hover:border-neon-lime/50 hover:shadow-[0_0_20px_rgba(132,204,22,0.1)] transition-all group cursor-pointer h-full flex flex-col"
                                    >
                                        <div className="p-6 flex-1">
                                            {/* Header */}
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative">
                                                        <img src={junior.avatar} alt={junior.name} className="w-14 h-14 rounded-full border-2 border-neon-lime/20 group-hover:border-neon-lime transition-colors" />
                                                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-zinc-900 rounded-full"></div>
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-white text-lg group-hover:text-neon-lime transition-colors line-clamp-1">{junior.name}</h3>
                                                        <p className="text-xs text-neon-purple font-bold tracking-wide">{junior.role}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Rating Badge */}
                                            <div className="mb-4 flex gap-2">
                                                <div className="inline-flex items-center gap-1.5 bg-yellow-500/10 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/20">
                                                    <Star size={12} fill="currentColor" />
                                                    {junior.rating}
                                                    <span className="text-gray-500 font-normal"> / 5.0</span>
                                                </div>
                                                {junior.isFollowed && (
                                                    <div className="inline-flex items-center gap-1 bg-neon-lime/10 text-neon-lime px-2 py-1 rounded-full text-xs font-bold border border-neon-lime/20">
                                                        <UserCheck size={12} /> Following
                                                    </div>
                                                )}
                                            </div>

                                            <hr className="border-white/5 mb-4" />

                                            {/* Details */}
                                            <div className="space-y-2.5 text-sm text-gray-300 mb-6 font-medium">
                                                <div className="flex items-center gap-3">
                                                    <Building2 size={16} className="text-gray-500 shrink-0" />
                                                    <span className="truncate">{junior.college}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <GraduationCap size={16} className="text-gray-500 shrink-0" />
                                                    <span className="truncate">{junior.degree} in {junior.stream}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-4 h-4 rounded-full border border-gray-500 flex items-center justify-center text-[10px] shrink-0 font-serif">Y</div>
                                                    <span>{junior.year}</span>
                                                </div>
                                            </div>

                                            {/* Skills Tags */}
                                            <div className="flex flex-wrap gap-2 mb-2">
                                                {junior.skills.slice(0, 3).map(skill => (
                                                    <span key={skill} className="px-2.5 py-1 bg-white/5 rounded-md text-xs text-gray-400 border border-white/5 group-hover:border-white/10 transition-colors">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Actions Footer */}
                                        <div className="p-4 bg-black/20 border-t border-white/5 grid grid-cols-2 gap-3">
                                            <button
                                                onClick={(e) => handleFollow(junior.id, e)}
                                                className={`py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${junior.isFollowed
                                                    ? "bg-white/5 text-gray-400 hover:text-white"
                                                    : "bg-neon-lime text-black hover:bg-lime-400 hover:shadow-[0_0_15px_rgba(132,204,22,0.5)]"
                                                    }`}
                                            >
                                                {junior.isFollowed ? "Unfollow" : "Connect"}
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setActiveChat(junior); }}
                                                className="py-2.5 bg-white/5 text-white hover:bg-white/10 border border-white/10 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all group/btn"
                                            >
                                                Chat <MessageSquare size={16} className="group-hover/btn:scale-110 transition-transform" />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>

            {/* --- FULL PROFILE MODAL --- */}
            <AnimatePresence>
                {selectedJunior && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedJunior(null)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="bg-[#0a0a0a] border border-white/10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl relative z-10 shadow-2xl shadow-neon-lime/5"
                        >
                            {/* Modal Header Image */}
                            <div className="h-40 bg-gradient-to-r from-neon-blue/20 to-neon-lime/20 relative">
                                <button
                                    onClick={() => setSelectedJunior(null)}
                                    className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-white hover:text-black transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Profile Content */}
                            <div className="px-8 pb-8 -mt-16">
                                <div className="flex flex-col md:flex-row items-start gap-6">
                                    <img
                                        src={selectedJunior.avatar}
                                        alt={selectedJunior.name}
                                        className="w-32 h-32 rounded-full border-4 border-[#0a0a0a] bg-black shadow-xl"
                                    />
                                    <div className="pt-16 md:pt-16 flex-1 w-full">
                                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                            <div>
                                                <h2 className="text-3xl font-bold text-white">{selectedJunior.name}</h2>
                                                <p className="text-neon-lime font-medium text-lg">{selectedJunior.role}</p>
                                                <p className="text-gray-400 text-sm mt-1">{selectedJunior.college} • {selectedJunior.year}</p>
                                            </div>
                                            <div className="flex gap-3 w-full md:w-auto">
                                                <button
                                                    onClick={() => handleFollow(selectedJunior.id)}
                                                    className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl font-bold transition-all ${selectedJunior.isFollowed ? "bg-white/10 text-white" : "bg-neon-lime text-black hover:shadow-[0_0_15px_rgba(132,204,22,0.6)]"}`}
                                                >
                                                    {selectedJunior.isFollowed ? "Connected" : "Connect"}
                                                </button>
                                                <button
                                                    onClick={() => { setActiveChat(selectedJunior); setSelectedJunior(null); }}
                                                    className="flex-1 md:flex-none px-6 py-2.5 bg-neon-purple text-white rounded-xl font-bold hover:bg-neon-pink transition-colors"
                                                >
                                                    Message
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
                                    <div className="lg:col-span-2 space-y-8">
                                        <section>
                                            <h3 className="text-xl font-bold text-white mb-3">About</h3>
                                            <p className="text-gray-300 leading-relaxed">{selectedJunior.bio}</p>
                                        </section>

                                        <section>
                                            <h3 className="text-xl font-bold text-white mb-3">Skills</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {selectedJunior.skills.map(skill => (
                                                    <span key={skill} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-green-400">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </section>

                                        <section>
                                            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                                                Activity <span className="text-sm font-normal text-gray-500">(Level {Math.floor(selectedJunior.rating)})</span>
                                            </h3>
                                            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="flex text-yellow-500">
                                                        {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < Math.floor(selectedJunior.rating) ? "currentColor" : "none"} />)}
                                                    </div>
                                                </div>
                                                <p className="text-gray-400 text-sm italic">"Very active in doubts and project collaborations."</p>
                                            </div>
                                        </section>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                            <h4 className="font-bold text-gray-200 mb-4 flex items-center gap-2"><GraduationCap size={18} /> Education</h4>
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="text-white font-medium">{selectedJunior.degree}</p>
                                                    <p className="text-sm text-gray-400">{selectedJunior.stream}</p>
                                                    <p className="text-xs text-gray-500 mt-1">Status: {selectedJunior.year}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                            <h4 className="font-bold text-gray-200 mb-4 flex items-center gap-2"><MoreVertical size={18} /> Stats</h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="text-center p-3 bg-black/40 rounded-xl">
                                                    <p className="text-2xl font-bold text-white">{selectedJunior.reviewsCount}</p>
                                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest">Projects</p>
                                                </div>
                                                <div className="text-center p-3 bg-black/40 rounded-xl">
                                                    <p className="text-2xl font-bold text-neon-lime">12</p>
                                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest">Collaborations</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* --- CHAT OVERLAY --- */}
            <AnimatePresence>
                {activeChat && (
                    <motion.div
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        className="fixed bottom-0 right-4 md:right-10 w-full md:w-96 bg-[#0f0f0f] border border-white/10 rounded-t-2xl shadow-2xl z-50 flex flex-col max-h-[600px] h-[80vh]"
                    >
                        {/* Chat Header */}
                        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-zinc-900 rounded-t-2xl">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <img src={activeChat.avatar} alt="Avatar" className="w-10 h-10 rounded-full" />
                                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-zinc-900 rounded-full"></div>
                                </div>
                                <div>
                                    <h4 className="font-bold text-white text-sm">{activeChat.name}</h4>
                                    <p className="text-xs text-green-400">Online</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="p-2 hover:bg-white/10 rounded-full transition-colors"><MoreVertical size={18} className="text-gray-400" /></button>
                                <button onClick={() => setActiveChat(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={18} className="text-gray-400" /></button>
                            </div>
                        </div>

                        {/* Chat Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50" ref={chatScrollRef}>
                            <p className="text-center text-xs text-gray-600 my-4">Today</p>
                            {chatMessages.map(msg => (
                                <div key={msg.id} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${msg.sender === "me" ? "bg-neon-blue text-black font-medium" : "bg-white/10 text-gray-200"}`}>
                                        <p>{msg.text}</p>
                                        <p className={`text-[10px] mt-1 text-right ${msg.sender === "me" ? "text-black/60" : "text-gray-500"}`}>{msg.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-3 border-t border-white/10 bg-zinc-900">
                            <form
                                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                                className="flex gap-2"
                            >
                                <input
                                    type="text"
                                    placeholder="Type a message..."
                                    value={newMessage}
                                    onChange={e => setNewMessage(e.target.value)}
                                    className="flex-1 bg-black border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:border-neon-lime outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="p-2.5 bg-neon-lime text-black rounded-full hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all"
                                >
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </main>
    );
}
