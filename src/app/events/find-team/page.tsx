"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import ParticipantCard from "@/components/ParticipantCard";
import AIBot from "@/components/AIBot";
import { Search, Filter, GraduationCap, Code, Building, Plus, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import FloatingChatWidget from "@/components/FloatingChatWidget";
import ScheduleMeetingModal from "@/components/ScheduleMeetingModal";
import MeetingHistory from "@/components/MeetingHistory";
import { Clock } from "lucide-react";

export default function FindTeamPage() {
    const [activeTab, setActiveTab] = useState<"find" | "history">("find");
    const [searchQuery, setSearchQuery] = useState("");
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [requestStatus, setRequestStatus] = useState<string | null>(null);

    // Chat & Meeting State
    const [activeChats, setActiveChats] = useState<string[]>([]); // Using Name as ID for this mock data
    const [minimizedChats, setMinimizedChats] = useState<string[]>([]);
    const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
    const [meetingPeer, setMeetingPeer] = useState<any>(null); // Using any for simplicity with Participant type

    // History State with Persistence
    const [historyRecordings, setHistoryRecordings] = useState<any[]>([]);
    const [historyChats, setHistoryChats] = useState<any[]>([]);

    useEffect(() => {
        const savedRecs = localStorage.getItem('historyRecordings');
        const savedChats = localStorage.getItem('historyChats');
        if (savedRecs) setHistoryRecordings(JSON.parse(savedRecs));
        else {
            // Mock Initial Data if empty
            setHistoryRecordings([
                { id: 101, title: "Team Sync: Frontend Architecture", date: "Dec 12, 2024", duration: "45:12", size: "240 MB", participants: ["Sarah Chen", "You"] },
            ]);
        }

        if (savedChats) setHistoryChats(JSON.parse(savedChats));
        else {
            // Mock Initial Data if empty
            setHistoryChats([
                { id: 201, title: "Chat with Emily Davis", date: "Dec 10, 2024", messages: 34, participants: ["Emily Davis", "You"] },
            ]);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('historyRecordings', JSON.stringify(historyRecordings));
    }, [historyRecordings]);

    useEffect(() => {
        localStorage.setItem('historyChats', JSON.stringify(historyChats));
    }, [historyChats]);


    const handleSaveRecording = (details: any) => {
        const newRec = { ...details, id: Date.now() };
        setHistoryRecordings(prev => [newRec, ...prev]);
        setActiveTab("history"); // Optional: Switch to history to show it saved? Maybe just toast.
        setRequestStatus("Meeting recording saved to History!");
        setTimeout(() => setRequestStatus(null), 3000);
    };

    const handleSaveChat = (chatData: any) => {
        const newChat = { ...chatData, id: Date.now() };
        setHistoryChats(prev => [newChat, ...prev]);
        setRequestStatus("Chat log saved to History!");
        setTimeout(() => setRequestStatus(null), 3000);
    };

    const handleDeleteRecording = (id: number) => {
        setHistoryRecordings(prev => prev.filter(r => r.id !== id));
    };

    const handleDeleteChat = (id: number) => {
        setHistoryChats(prev => prev.filter(c => c.id !== id));
    };


    const handleChat = (name: string) => {
        if (!activeChats.includes(name)) {
            setActiveChats(prev => [...prev, name]);
        }
        if (minimizedChats.includes(name)) {
            setMinimizedChats(prev => prev.filter(n => n !== name));
        }
    };

    const handleMinimizeChat = (name: string) => {
        setMinimizedChats(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]);
    };

    const handleCloseChat = (name: string) => {
        setActiveChats(prev => prev.filter(n => n !== name));
        setMinimizedChats(prev => prev.filter(n => n !== name));
    };

    const handleVideo = (participant: any) => {
        setMeetingPeer(participant);
        setIsMeetingModalOpen(true);
    };

    const [participants, setParticipants] = useState([
        {
            name: "Sarah Chen",
            role: "Full Stack Developer",
            college: "Stanford University",
            skills: ["React", "Node.js", "TypeScript"],
            rating: 4.9,
            projects: 12,
            teammates: 24,
            image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
            isOnline: true
        },
        {
            name: "Alex Kumar",
            role: "AI/ML Engineer",
            college: "IIT Bombay",
            skills: ["Python", "TensorFlow", "PyTorch"],
            rating: 4.8,
            projects: 8,
            teammates: 15,
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
            isOnline: false
        },
        {
            name: "Emily Davis",
            role: "UI/UX Designer",
            college: "Parsons School of Design",
            skills: ["Figma", "Adobe XD", "Prototyping"],
            rating: 5.0,
            projects: 20,
            teammates: 32,
            image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200",
            isOnline: true
        },
        {
            name: "Michael Brown",
            role: "Blockchain Dev",
            college: "MIT",
            skills: ["Solidity", "Rust", "Web3.js"],
            rating: 4.7,
            projects: 6,
            teammates: 10,
            image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
            isOnline: true
        }
    ]);

    const [newProfile, setNewProfile] = useState({
        name: "",
        college: "",
        year: "1st Year",
        degree: "B.Tech",
        interests: [] as string[],
        role: ""
    });

    const interestsList = ["Hackathon", "Ideathon", "Summit", "Workshop", "Competition", "Meetup"];

    const handleJoinSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setParticipants([{
            name: newProfile.name,
            role: newProfile.role || "Enthusiast",
            college: newProfile.college,
            skills: newProfile.interests.slice(0, 3),
            rating: 5.0, // New users start with 5.0
            projects: 0,
            teammates: 0,
            image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200", // Default avatar
            isOnline: true
        }, ...participants]);
        setIsJoinModalOpen(false);
    };

    const handleInterestChange = (interest: string) => {
        if (newProfile.interests.includes(interest)) {
            setNewProfile({ ...newProfile, interests: newProfile.interests.filter(i => i !== interest) });
        } else {
            setNewProfile({ ...newProfile, interests: [...newProfile.interests, interest] });
        }
    };

    const handleConnect = (name: string) => {
        console.log("Attempting to connect with:", name);
        const participant = participants.find(p => p.name === name);
        if (participant) {
            try {
                const existingTeam = JSON.parse(localStorage.getItem('myTeam') || '[]');
                if (!existingTeam.find((p: any) => p.name === name)) {
                    const newTeam = [...existingTeam, participant];
                    localStorage.setItem('myTeam', JSON.stringify(newTeam));
                    setRequestStatus(`Successfully added ${name} to your Team! 🚀`);
                } else {
                    setRequestStatus(`${name} is already in your team!`);
                }
            } catch (e) {
                console.error("Error in handleConnect:", e);
                setRequestStatus("Error adding team member.");
            }
            setTimeout(() => setRequestStatus(null), 3000);
        }
    };

    const [selectedSkill, setSelectedSkill] = useState("All Skills");
    const [selectedCollege, setSelectedCollege] = useState("All Colleges");
    const [selectedYear, setSelectedYear] = useState("Any Year");
    const [isAIMatch, setIsAIMatch] = useState(false);

    const filteredParticipants = participants.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesSkill = selectedSkill === "All Skills" || p.skills.some(s => s.includes(selectedSkill));
        const matchesCollege = selectedCollege === "All Colleges" || p.college.includes(selectedCollege === "IITs" ? "IIT" : selectedCollege); // Simple matching
        // Note: Year matching is not in the data, so we'll skip it or add dummy data later. For now, let's assume it matches.

        const matchesAI = !isAIMatch || (p.rating >= 4.8 && p.isOnline); // AI Match logic: High rating + Online

        return matchesSearch && matchesSkill && matchesCollege && matchesAI;
    });

    return (
        <main className="min-h-screen bg-neon-dark text-white selection:bg-neon-cyan selection:text-neon-dark">
            <Navbar />
            <AIBot />

            {/* Agentic Status Toast */}
            <AnimatePresence>
                {requestStatus && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-neon-blue/10 border border-neon-blue text-neon-blue px-6 py-3 rounded-full flex items-center gap-2 backdrop-blur-md"
                    >
                        <Sparkles className="w-4 h-4 animate-pulse" />
                        {requestStatus}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="pt-24 px-4 pb-20 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div>
                        <h1 className="text-4xl md:text-6xl font-bold mb-4">
                            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">Dream Team</span>
                        </h1>
                        <p className="text-gray-400 max-w-xl">
                            Connect with talented students, form teams for hackathons, and build amazing projects together.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <div className="bg-white/5 p-1 rounded-xl flex gap-1 border border-white/10">
                            <button
                                onClick={() => setActiveTab("find")}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'find' ? 'bg-neon-blue text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                Find Team
                            </button>
                            <button
                                onClick={() => setActiveTab("history")}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'history' ? 'bg-neon-purple text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                <Clock className="w-4 h-4" />
                                History
                            </button>
                        </div>
                        <button
                            onClick={() => setIsJoinModalOpen(true)}
                            className="px-6 py-3 bg-neon-purple text-white font-bold rounded-xl hover:bg-neon-pink transition-colors flex items-center gap-2 shadow-lg shadow-neon-purple/20"
                        >
                            <Plus className="w-5 h-5" />
                            Join as Interested
                        </button>
                    </div>
                </div>

                {activeTab === "history" ? (
                    <MeetingHistory
                        recordings={historyRecordings}
                        chatLogs={historyChats}
                        onDeleteRecording={handleDeleteRecording}
                        onDeleteChat={handleDeleteChat}
                    />
                ) : (
                    <>
                        {/* Search & Filters */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-12 backdrop-blur-sm">
                            <div className="flex flex-col gap-6">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1 relative">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search by name, role, or skill..."
                                            className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>

                                    <button
                                        onClick={() => setIsAIMatch(!isAIMatch)}
                                        className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border ${isAIMatch
                                            ? "bg-neon-blue/20 border-neon-blue text-neon-blue shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                                            : "bg-black/50 border-white/10 text-gray-400 hover:border-neon-blue/50"
                                            }`}
                                    >
                                        <Sparkles className={`w-5 h-5 ${isAIMatch ? "animate-pulse" : ""}`} />
                                        {isAIMatch ? "AI Match Active" : "AI Smart Match"}
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="relative">
                                        <Code className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neon-purple" />
                                        <select
                                            className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-neon-blue/50 appearance-none cursor-pointer"
                                            value={selectedSkill}
                                            onChange={(e) => setSelectedSkill(e.target.value)}
                                        >
                                            <option>All Skills</option>
                                            <option value="React">React</option>
                                            <option value="Python">Python</option>
                                            <option value="Design">Design</option>
                                            <option value="Blockchain">Blockchain</option>
                                        </select>
                                    </div>

                                    <div className="relative">
                                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neon-purple" />
                                        <select
                                            className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-neon-blue/50 appearance-none cursor-pointer"
                                            value={selectedCollege}
                                            onChange={(e) => setSelectedCollege(e.target.value)}
                                        >
                                            <option>All Colleges</option>
                                            <option>IITs</option>
                                            <option>Stanford</option>
                                            <option>MIT</option>
                                        </select>
                                    </div>

                                    <div className="relative">
                                        <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neon-purple" />
                                        <select
                                            className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-neon-blue/50 appearance-none cursor-pointer"
                                            value={selectedYear}
                                            onChange={(e) => setSelectedYear(e.target.value)}
                                        >
                                            <option>Any Year</option>
                                            <option>1st Year</option>
                                            <option>2nd Year</option>
                                            <option>3rd Year</option>
                                            <option>4th Year</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Participants Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <AnimatePresence>
                                {filteredParticipants.map((participant, index) => (
                                    <motion.div
                                        key={participant.name + index}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <ParticipantCard
                                            {...participant}
                                            onChat={() => handleChat(participant.name)}
                                            // wrapper onClick was removed/ignored as buttons handle events
                                            onConnect={() => handleConnect(participant.name)}
                                            onVideo={() => handleVideo(participant)}
                                        />
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {filteredParticipants.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-500">
                                    No teammates found matching your criteria.
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* Join Modal */}
            <AnimatePresence>
                {
                    isJoinModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsJoinModalOpen(false)}
                                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]"
                            >
                                <button
                                    onClick={() => setIsJoinModalOpen(false)}
                                    className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                                >
                                    <X className="w-5 h-5 text-gray-400" />
                                </button>

                                <h2 className="text-3xl font-bold mb-6">Join as Interested</h2>

                                <form onSubmit={handleJoinSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
                                            <input
                                                required
                                                type="text"
                                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                                value={newProfile.name}
                                                onChange={e => setNewProfile({ ...newProfile, name: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-2">Role / Title</label>
                                            <input
                                                required
                                                type="text"
                                                placeholder="e.g. Frontend Dev"
                                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                                value={newProfile.role}
                                                onChange={e => setNewProfile({ ...newProfile, role: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">College Name</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                            value={newProfile.college}
                                            onChange={e => setNewProfile({ ...newProfile, college: e.target.value })}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-2">Year of Study</label>
                                            <select
                                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                                value={newProfile.year}
                                                onChange={e => setNewProfile({ ...newProfile, year: e.target.value })}
                                            >
                                                <option>1st Year</option>
                                                <option>2nd Year</option>
                                                <option>3rd Year</option>
                                                <option>4th Year</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-2">Degree Type</label>
                                            <div className="flex gap-4 mt-2">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="degree"
                                                        value="B.Tech"
                                                        checked={newProfile.degree === "B.Tech"}
                                                        onChange={e => setNewProfile({ ...newProfile, degree: e.target.value })}
                                                        className="accent-neon-blue"
                                                    />
                                                    <span className="text-sm">B.Tech</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="degree"
                                                        value="Degree"
                                                        checked={newProfile.degree === "Degree"}
                                                        onChange={e => setNewProfile({ ...newProfile, degree: e.target.value })}
                                                        className="accent-neon-blue"
                                                    />
                                                    <span className="text-sm">Degree</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-3">Interested In</label>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {interestsList.map(interest => (
                                                <label key={interest} className="flex items-center gap-2 cursor-pointer bg-white/5 p-3 rounded-xl hover:bg-white/10 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={newProfile.interests.includes(interest)}
                                                        onChange={() => handleInterestChange(interest)}
                                                        className="accent-neon-purple w-4 h-4"
                                                    />
                                                    <span className="text-sm">{interest}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full py-4 bg-neon-purple text-white font-bold rounded-xl hover:bg-neon-pink transition-colors shadow-lg shadow-neon-purple/20"
                                    >
                                        Join Community
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )
                }
            </AnimatePresence >
            {/* Active Floating Chat Widgets */}
            <div className="fixed bottom-0 right-4 flex gap-4 pr-16 items-end pointer-events-none z-[50]">
                {activeChats.map(name => {
                    const peer = participants.find(p => p.name === name);
                    if (!peer) return null;
                    return (
                        <div key={name} className="pointer-events-auto">
                            <FloatingChatWidget
                                peer={peer}
                                onClose={() => handleCloseChat(name)}
                                onMinimize={() => handleMinimizeChat(name)}
                                isMinimized={minimizedChats.includes(name)}
                                onSaveChat={handleSaveChat}
                            />
                        </div>
                    );
                })}
            </div>

            {/* Meeting Modal */}
            <ScheduleMeetingModal
                isOpen={isMeetingModalOpen}
                onClose={() => setIsMeetingModalOpen(false)}
                peer={meetingPeer}
                onMeetingEnd={handleSaveRecording}
            />
        </main>
    );
}
