"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Trophy,
    Calendar,
    Users,
    TrendingUp,
    Award,
    CheckCircle2,
    Circle,
    MessageSquare,
    Bot,
    Search,
    Filter,
    ChevronDown,
    Plane,
    ArrowRight
} from "lucide-react";

// --- Mock Data ---

const MOCK_STUDENTS = Array.from({ length: 50 }).map((_, i) => ({
    id: i + 1,
    name: `Student ${i + 1}`,
    course: ["B.Tech CS", "B.Tech IT", "B.Tech ECE"][i % 3], // Deterministic
    year: (i % 4) + 1, // Deterministic
    projects: (i % 10) + 1,
    internships: i % 3,
    attendance: 80 + (i % 20), // 80-99%
    events: i % 15,
    score: 500 + (i % 500) + ((i % 10) * 50), // Deterministic score
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`
})).sort((a, b) => b.score - a.score);

const EVENT_CATEGORIES = [
    "Hackathon", "Ideathon", "Startup Pitch", "Cultural Performance", "Project Expo", "Paper Presentation"
];

const MOCK_TEAMS = [
    {
        id: 101,
        name: "Code Crusaders",
        category: "Hackathon",
        members: ["Alice", "Bob", "Charlie", "David"],
        leader: "Alice",
        travel: { booked: true, returnBooked: false },
        chat: [
            { sender: "Alice", message: "We need to finalize the API schema.", time: "10:30 AM" },
            { sender: "Bob", message: "I'm working on the auth middleware now.", time: "10:35 AM" },
        ]
    },
    {
        id: 102,
        name: "InnovateX",
        category: "Startup Pitch",
        members: ["Eve", "Frank"],
        leader: "Eve",
        travel: { booked: true, returnBooked: true },
        chat: [
            { sender: "Eve", message: "Pitch deck is 80% done.", time: "09:00 AM" },
        ]
    },
    {
        id: 103,
        name: "Artistic Souls",
        category: "Cultural Performance",
        members: ["Grace", "Heidi", "Ivan"],
        leader: "Grace",
        travel: { booked: false, returnBooked: false },
        chat: []
    }
];

export default function OrganizerDashboard() {
    const [activeTab, setActiveTab] = useState<'rankings' | 'tracking'>('rankings');

    return (
        <div className="min-h-screen bg-black text-white pt-24 px-4 sm:px-8 relative overflow-hidden font-sans">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-cyan/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-purple/10 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div className="relative">
                        <a href="/meetup-marketplace" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors group">
                            <ArrowRight className="rotate-180 group-hover:-translate-x-1 transition-transform" size={20} />
                            Back to Marketplace
                        </a>
                        <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan via-white to-neon-purple mb-4">
                            Organizer Dashboard
                        </h1>
                        <p className="text-xl text-gray-400 max-w-2xl">
                            Manage student performance metrics, track event participation, and oversee team logistics in real-time.
                        </p>
                    </div>

                    {/* Tab Switcher */}
                    <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                        <button
                            onClick={() => setActiveTab('rankings')}
                            className={`px-6 py-3 rounded-lg font-bold transition-all flex items-center gap-2 ${activeTab === 'rankings' ? 'bg-neon-cyan text-black shadow-[0_0_15px_rgba(34,211,238,0.4)]' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Trophy size={20} />
                            Student Rankings
                        </button>
                        <button
                            onClick={() => setActiveTab('tracking')}
                            className={`px-6 py-3 rounded-lg font-bold transition-all flex items-center gap-2 ${activeTab === 'tracking' ? 'bg-neon-purple text-black shadow-[0_0_15px_rgba(216,180,254,0.4)]' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Calendar size={20} />
                            Event Tracking
                        </button>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'rankings' ? (
                        <RankingView key="rankings" />
                    ) : (
                        <EventTrackingView key="tracking" />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Ranking View Component ---

function RankingView() {
    const [selectedCourse, setSelectedCourse] = useState("All");
    const [selectedYear, setSelectedYear] = useState("All");
    const [topN, setTopN] = useState<number>(10);

    const filteredStudents = MOCK_STUDENTS.filter(s => {
        if (selectedCourse !== "All" && s.course !== selectedCourse) return false;
        if (selectedYear !== "All" && s.year.toString() !== selectedYear) return false;
        return true;
    }).slice(0, topN);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
        >
            {/* Filters */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-wrap gap-6 items-center">
                <div className="flex items-center gap-3">
                    <Filter className="text-neon-cyan" size={20} />
                    <span className="font-bold text-lg">Filters:</span>
                </div>

                <div className="flex flex-wrap gap-4">
                    <select
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        className="bg-black/50 border border-white/20 rounded-lg px-4 py-2 text-sm focus:border-neon-cyan outline-none"
                    >
                        <option value="All">All Courses</option>
                        <option value="B.Tech CS">B.Tech CS</option>
                        <option value="B.Tech IT">B.Tech IT</option>
                        <option value="B.Tech ECE">B.Tech ECE</option>
                    </select>

                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="bg-black/50 border border-white/20 rounded-lg px-4 py-2 text-sm focus:border-neon-cyan outline-none"
                    >
                        <option value="All">All Years</option>
                        <option value="1">1st Year</option>
                        <option value="2">2nd Year</option>
                        <option value="3">3rd Year</option>
                        <option value="4">4th Year</option>
                    </select>

                    <div className="flex gap-2">
                        {[3, 10, 15, 20].map(n => (
                            <button
                                key={n}
                                onClick={() => setTopN(n)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${topN === n ? 'bg-white text-black border-white' : 'bg-transparent text-gray-400 border-white/20 hover:border-white/50'}`}
                            >
                                Top {n}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Top 3 Podium (Only if TopN >= 3) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end mb-12">
                {[1, 0, 2].map((idx) => { // Render Order: 2nd, 1st, 3rd to make visual pyramid
                    const student = filteredStudents[idx];
                    if (!student) return null;
                    const isFirst = idx === 0;
                    return (
                        <div key={student.id} className={`bg-white/5 border ${isFirst ? 'border-neon-cyan bg-neon-cyan/5' : 'border-white/10'} rounded-2xl p-6 flex flex-col items-center text-center relative ${isFirst ? 'scale-110 z-10 shadow-[0_0_30px_rgba(34,211,238,0.2)]' : 'scale-100 opacity-80'}`}>
                            <div className="absolute -top-4 bg-black px-3 py-1 rounded-full border border-white/20 font-bold text-xs uppercase tracking-wider">
                                Rank #{idx + 1}
                            </div>
                            <div className={`w-24 h-24 rounded-full border-4 ${isFirst ? 'border-neon-cyan' : 'border-gray-500'} overflow-hidden mb-4 bg-black`}>
                                <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" />
                            </div>
                            <h3 className="text-xl font-bold mb-1">{student.name}</h3>
                            <p className="text-sm text-gray-400 mb-4">{student.course} • Year {student.year}</p>
                            <div className="grid grid-cols-3 gap-2 w-full text-xs">
                                <div className="bg-white/5 rounded p-2">
                                    <div className="text-neon-purple font-bold">{student.projects}</div>
                                    <div className="text-[10px] text-gray-500">Projects</div>
                                </div>
                                <div className="bg-white/5 rounded p-2">
                                    <div className="text-green-400 font-bold">{student.attendance}%</div>
                                    <div className="text-[10px] text-gray-500">Attn.</div>
                                </div>
                                <div className="bg-white/5 rounded p-2">
                                    <div className="text-blue-400 font-bold">{student.score}</div>
                                    <div className="text-[10px] text-gray-500">Score</div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Leaderboard Table */}
            <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/5 text-gray-400 text-sm uppercase tracking-wider">
                            <th className="p-6 font-medium">Rank</th>
                            <th className="p-6 font-medium">Student</th>
                            <th className="p-6 font-medium text-center">Year</th>
                            <th className="p-6 font-medium text-center">Score</th>
                            <th className="p-6 font-medium text-center">Performance</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredStudents.slice(3).map((student, index) => (
                            <tr key={student.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-6 font-bold text-gray-500">#{index + 4}</td>
                                <td className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden">
                                            <img src={student.avatar} alt={student.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-white">{student.name}</div>
                                            <div className="text-xs text-gray-500">{student.course}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-6 text-center text-gray-300">Year {student.year}</td>
                                <td className="p-6 text-center font-bold text-neon-cyan">{student.score}</td>
                                <td className="p-6">
                                    <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
                                        <div className="flex items-center gap-1" title="Projects">
                                            <Award size={14} className="text-purple-400" /> {student.projects}
                                        </div>
                                        <div className="flex items-center gap-1" title="Attendance">
                                            <CheckCircle2 size={14} className="text-green-400" /> {student.attendance}%
                                        </div>
                                        <div className="flex items-center gap-1" title="Events">
                                            <TrendingUp size={14} className="text-blue-400" /> {student.events}
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
}

// --- Event Tracking & Chat Component ---

function EventTrackingView() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");

    // Logic for Chat Expansion
    const [expandedTeamId, setExpandedTeamId] = useState<number | null>(null);

    const filteredTeams = MOCK_TEAMS.filter(t => {
        if (selectedCategory !== "All" && t.category !== selectedCategory) return false;
        if (searchQuery && !t.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
    });

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
        >
            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search teams or events..."
                        className="w-full bg-black border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:border-neon-purple outline-none"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide w-full md:w-auto">
                    <button
                        onClick={() => setSelectedCategory("All")}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${selectedCategory === "All" ? 'bg-white text-black border-white' : 'border-white/20 text-gray-400 hover:border-white/50'}`}
                    >
                        All Events
                    </button>
                    {EVENT_CATEGORIES.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border ${selectedCategory === cat ? 'bg-white text-black border-white' : 'border-white/20 text-gray-400 hover:border-white/50'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Teams Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredTeams.map(team => (
                    <div key={team.id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-neon-purple/30 transition-colors">
                        <div className="p-6 border-b border-white/5">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="text-xs font-bold text-neon-purple mb-1 uppercase tracking-wider">{team.category}</div>
                                    <h3 className="text-2xl font-bold text-white">{team.name}</h3>
                                </div>
                                <div className="flex gap-2">
                                    {/* Travel Status Badges */}
                                    <div
                                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${team.travel.booked ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}
                                        title="Departure Ticket"
                                    >
                                        <Plane size={12} className={team.travel.booked ? "fill-current" : ""} /> {team.travel.booked ? "Booked" : "Pending"}
                                    </div>
                                    <div
                                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${team.travel.returnBooked ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}
                                        title="Return Ticket"
                                    >
                                        <TrendingUp size={12} className="rotate-180" /> {team.travel.returnBooked ? "Returned" : "No Return"}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-gray-400 text-sm">Leader: <span className="text-white">{team.leader}</span></span>
                                <span className="w-1 h-1 bg-gray-600 rounded-full" />
                                <span className="text-gray-400 text-sm">{team.members.length} Members</span>
                            </div>

                            <button
                                onClick={() => setExpandedTeamId(expandedTeamId === team.id ? null : team.id)}
                                className="w-full py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                            >
                                <MessageSquare size={16} />
                                {expandedTeamId === team.id ? "Close Chat" : "View Team Updates"}
                            </button>
                        </div>

                        {/* Chat Section (Expandable) */}
                        <AnimatePresence>
                            {expandedTeamId === team.id && (
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: "auto" }}
                                    exit={{ height: 0 }}
                                    className="overflow-hidden bg-black/20"
                                >
                                    <div className="p-4 space-y-4">
                                        <div className="h-48 overflow-y-auto space-y-3 p-2 scrollbar-thin scrollbar-thumb-white/10">
                                            {team.chat.length > 0 ? team.chat.map((msg, idx) => (
                                                <div key={idx} className={`flex flex-col ${msg.sender === "Organizer" ? "items-end" : "items-start"}`}>
                                                    <div className={`max-w-[80%] p-3 rounded-xl text-sm ${msg.sender === "Organizer" ? "bg-neon-purple text-black rounded-tr-none" : "bg-white/10 rounded-tl-none"}`}>
                                                        <span className="text-[10px] opacity-70 block mb-1 font-bold uppercase">{msg.sender}</span>
                                                        {msg.message}
                                                    </div>
                                                    <span className="text-[10px] text-gray-500 mt-1">{msg.time}</span>
                                                </div>
                                            )) : (
                                                <div className="text-center text-gray-500 text-sm py-10">No messages yet.</div>
                                            )}
                                        </div>

                                        {/* AI Action Area */}
                                        <div className="border-t border-white/10 pt-4 flex flex-col gap-2">
                                            <div className="flex gap-2">
                                                <input
                                                    placeholder="Type a message to the team..."
                                                    className="flex-1 bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-sm focus:border-neon-purple outline-none"
                                                />
                                                <button className="p-2 bg-neon-purple text-black rounded-lg hover:bg-neon-pink transition-colors">
                                                    <ArrowRight size={18} />
                                                </button>
                                            </div>
                                            <button className="flex items-center justify-center gap-2 w-full py-2 bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 border border-neon-purple/30 text-neon-cyan text-xs font-bold rounded-lg hover:bg-white/5 transition-all">
                                                <Bot size={14} />
                                                AI Summarize & Auto-Reply
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>

            {filteredTeams.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    <Calendar size={48} className="mx-auto mb-4 opacity-30" />
                    <p>No teams found matching your filters.</p>
                </div>
            )}
        </motion.div>
    );
}
