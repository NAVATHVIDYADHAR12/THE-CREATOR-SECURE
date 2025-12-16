"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, MessageSquare, Star, GraduationCap, Building, Clock, Download, X, Users, MessageCircle, Send, MoreVertical, Sparkles, Trash2, UserPlus } from "lucide-react";

// Mock Data for Seniors
const initialSeniors = [
    {
        id: 1,
        name: "Aravind Gupta",
        role: "System Architect",
        college: "IIT Bombay",
        degree: "B.Tech",
        stream: "Computer Science",
        year: "4th Year",
        rating: 4.9,
        feedbacks: 45,
        skills: ["System Design", "Distributed Systems", "Go"],
        isOnline: true,
        image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aravind"
    },
    {
        id: 2,
        name: "Priya Sharma",
        role: "AI Researcher",
        college: "IIT Delhi",
        degree: "M.Tech",
        stream: "Artificial Intelligence",
        year: "2nd Year",
        rating: 4.8,
        feedbacks: 32,
        skills: ["TensorFlow", "NLP", "Python"],
        isOnline: false,
        image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya"
    },
    {
        id: 3,
        name: "Vikram Singh",
        role: "Cyber Security Analyst",
        college: "BITS Pilani",
        degree: "B.Tech",
        stream: "Electronics",
        year: "3rd Year",
        rating: 4.7,
        feedbacks: 28,
        skills: ["Network Security", "Ethical Hacking", "Linux"],
        isOnline: true,
        image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram"
    },
    {
        id: 4,
        name: "Neha Patel",
        role: "Product Manager",
        college: "IIM Ahmedabad",
        degree: "MBA",
        stream: "Marketing",
        year: "1st Year",
        rating: 5.0,
        feedbacks: 56,
        skills: ["Product Strategy", "User Research", "Agile"],
        isOnline: true,
        image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Neha"
    },
    {
        id: 5,
        name: "Rahul Roy",
        role: "Blockchain Dev",
        college: "IIT Madras",
        degree: "B.Tech",
        stream: "Computer Science",
        year: "4th Year",
        rating: 4.6,
        feedbacks: 15,
        skills: ["Solidity", "Smart Contracts", "Web3"],
        isOnline: false,
        image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul"
    },
    {
        id: 6,
        name: "Sanya Mirzas",
        role: "Data Scientist",
        college: "IIT Kharagpur",
        degree: "B.Sc. Honors",
        stream: "Statistics",
        year: "3rd Year",
        rating: 4.8,
        feedbacks: 22,
        skills: ["Data Analysis", "R", "SQL"],
        isOnline: true,
        image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sanya"
    }
];

export default function SeniorConnect() {
    const [isStarted, setIsStarted] = useState(false);
    const [activeTab, setActiveTab] = useState<"connect" | "history">("connect");
    const [searchQuery, setSearchQuery] = useState("");
    const [seniors, setSeniors] = useState(initialSeniors);

    // Filters
    const [selectedDegree, setSelectedDegree] = useState("All Degrees");
    const [selectedStream, setSelectedStream] = useState("All Streams");
    const [selectedYear, setSelectedYear] = useState("All Years");

    // Chat State
    const [activeChatPeer, setActiveChatPeer] = useState<any>(null);
    const [chatMessages, setChatMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState("");

    // History State
    const [history, setHistory] = useState<any[]>([]);

    // Feedback State
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const [selectedSeniorForFeedback, setSelectedSeniorForFeedback] = useState<any>(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");

    // Join as Senior State
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [joinForm, setJoinForm] = useState({
        name: "",
        college: "",
        year: "3rd Year",
        stream: "",
        skills: "",
        bio: ""
    });

    // Load History & Custom Seniors from Local Storage
    useEffect(() => {
        const storedHistory = localStorage.getItem('senior_connect_history');
        if (storedHistory) {
            setHistory(JSON.parse(storedHistory));
        }

        const storedCustomSeniors = localStorage.getItem('senior_connect_custom_seniors');
        if (storedCustomSeniors) {
            try {
                const customSeniors = JSON.parse(storedCustomSeniors);
                setSeniors(prev => [...prev, ...customSeniors]);
            } catch (e) {
                console.error("Failed to parse custom seniors", e);
            }
        }
    }, []);

    // Filter Logic
    const filteredSeniors = useMemo(() => {
        return seniors.filter(senior => {
            const matchesSearch = senior.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                senior.college.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesDegree = selectedDegree === "All Degrees" || senior.degree === selectedDegree;
            const matchesStream = selectedStream === "All Streams" || senior.stream === selectedStream;
            const matchesYear = selectedYear === "All Years" || senior.year === selectedYear;

            return matchesSearch && matchesDegree && matchesStream && matchesYear;
        });
    }, [seniors, searchQuery, selectedDegree, selectedStream, selectedYear]);

    const handleStartNetworking = () => {
        setIsStarted(true);
    };

    const handleChat = (senior: any) => {
        setActiveChatPeer(senior);
        // Load existing chat or init
        const existingLog = history.find(h => h.peerId === senior.id);
        if (existingLog) {
            setChatMessages(existingLog.messages);
        } else {
            setChatMessages([{ sender: "system", text: `Start of conversation with ${senior.name}`, time: new Date().toLocaleTimeString() }]);
        }
    };

    const handleSendMessage = () => {
        if (!newMessage.trim()) return;
        const msg = { sender: "me", text: newMessage, time: new Date().toLocaleTimeString() };
        const updatedMsgs = [...chatMessages, msg];
        setChatMessages(updatedMsgs);
        setNewMessage("");

        // Mock Reply
        setTimeout(() => {
            const reply = { sender: "senior", text: "That sounds interesting! Tell me more.", time: new Date().toLocaleTimeString() };
            const finalMsgs = [...updatedMsgs, reply];
            setChatMessages(finalMsgs);
            saveToHistory(activeChatPeer, finalMsgs);
        }, 1500);
    };

    const saveToHistory = (peer: any, messages: any[]) => {
        const newEntry = {
            id: Date.now(),
            peerId: peer.id,
            peerName: peer.name,
            peerRole: peer.role,
            peerImage: peer.image,
            lastMessage: messages[messages.length - 1].text,
            date: new Date().toLocaleDateString(),
            messages: messages
        };

        // Update if exists, else add
        setHistory(prev => {
            const filtered = prev.filter(h => h.peerId !== peer.id);
            const updated = [newEntry, ...filtered];
            localStorage.setItem('senior_connect_history', JSON.stringify(updated));
            return updated;
        });
    };

    const handleOpenFeedback = (senior: any) => {
        setSelectedSeniorForFeedback(senior);
        setFeedbackModalOpen(true);
        setRating(0);
        setComment("");
    };

    const handleSubmitFeedback = () => {
        if (!selectedSeniorForFeedback) return;

        // Update local state mock
        setSeniors(prev => prev.map(s => {
            if (s.id === selectedSeniorForFeedback.id) {
                return { ...s, rating: ((s.rating * s.feedbacks) + rating) / (s.feedbacks + 1), feedbacks: s.feedbacks + 1 };
            }
            return s;
        }));

        alert(`Feedback submitted for ${selectedSeniorForFeedback.name}!`);
        setFeedbackModalOpen(false);
    };

    const handleDownloadHistory = () => {
        const historyText = JSON.stringify(history, null, 2);
        const blob = new Blob([historyText], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "senior_connect_history.json";
        a.click();
    };

    const handleRemoveHistory = (id: number) => {
        setHistory(prev => {
            const updated = prev.filter(item => item.id !== id);
            localStorage.setItem('senior_connect_history', JSON.stringify(updated));
            return updated;
        });
    };

    const handleJoinSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const newSenior = {
            id: Date.now(),
            name: joinForm.name,
            role: "Student Mentor", // Default role
            college: joinForm.college,
            degree: "B.Tech", // Default or add field
            stream: joinForm.stream,
            year: joinForm.year,
            rating: 0,
            feedbacks: 0,
            skills: joinForm.skills.split(',').map(s => s.trim()),
            isOnline: true,
            image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${joinForm.name.replace(/\s/g, '')}`,
            bio: joinForm.bio // Optional: store bio if utilized
        };

        // Update State
        setSeniors(prev => [newSenior, ...prev]);

        // Persist to Local Storage
        const storedCustomSeniors = JSON.parse(localStorage.getItem('senior_connect_custom_seniors') || '[]');
        localStorage.setItem('senior_connect_custom_seniors', JSON.stringify([...storedCustomSeniors, newSenior]));

        setIsJoinModalOpen(false);
        setJoinForm({ name: "", college: "", year: "3rd Year", stream: "", skills: "", bio: "" });
        alert("Registration Successful! You are now listed as a Senior Mentor.");
    };

    if (!isStarted) {
        return (
            <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10">
                <Users className="w-16 h-16 mx-auto text-neon-purple mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Senior Junior Connection</h3>
                <p className="text-gray-400 max-w-lg mx-auto mb-8">
                    Connect with seniors from IIT, MIT, and other colleges.
                    Chat history is saved for future reference. Filters available for Degree and Stream.
                </p>
                <button
                    onClick={handleStartNetworking}
                    className="px-8 py-4 bg-gradient-to-r from-neon-purple to-pink-500 text-white rounded-xl font-bold hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all transform hover:scale-105"
                >
                    Start Networking
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[600px]">
            {/* Header / Tabs */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Users className="text-neon-purple" />
                    Senior Connect
                    <span className="text-sm bg-neon-purple/20 text-neon-purple px-2 py-1 rounded-full">{seniors.length} Active</span>
                </h2>
                <div className="flex bg-black/40 p-1 rounded-xl">
                    <button
                        onClick={() => setIsJoinModalOpen(true)}
                        className="mr-4 px-4 py-2 bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 rounded-lg hover:bg-neon-cyan/30 transition-all font-bold text-sm flex items-center gap-2"
                    >
                        <UserPlus size={16} /> Join as Senior
                    </button>
                    <button
                        onClick={() => setActiveTab("connect")}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'connect' ? 'bg-neon-purple text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        Find Seniors
                    </button>
                    <button
                        onClick={() => setActiveTab("history")}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'history' ? 'bg-neon-blue text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                    >
                        <Clock className="w-4 h-4" /> History
                    </button>
                </div>
            </div>

            {activeTab === "connect" ? (
                <>
                    {/* Filters & Search */}
                    <div className="bg-black/20 p-6 rounded-xl border border-white/10 mb-8 space-y-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by senior name or college..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-neon-purple/50"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <select
                                value={selectedDegree}
                                onChange={(e) => setSelectedDegree(e.target.value)}
                                className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-purple/50 cursor-pointer"
                            >
                                <option>All Degrees</option>
                                <option>B.Tech</option>
                                <option>M.Tech</option>
                                <option>B.Sc. Honors</option>
                                <option>MBA</option>
                            </select>
                            <select
                                value={selectedStream}
                                onChange={(e) => setSelectedStream(e.target.value)}
                                className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-purple/50 cursor-pointer"
                            >
                                <option>All Streams</option>
                                <option>Computer Science</option>
                                <option>Electronics</option>
                                <option>Artificial Intelligence</option>
                                <option>Marketing</option>
                                <option>Statistics</option>
                            </select>
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-purple/50 cursor-pointer"
                            >
                                <option>All Years</option>
                                <option>1st Year</option>
                                <option>2nd Year</option>
                                <option>3rd Year</option>
                                <option>4th Year</option>
                            </select>
                        </div>
                    </div>

                    {/* Senior Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredSeniors.map(senior => (
                            <motion.div
                                key={senior.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-black/40 border border-white/10 rounded-2xl p-6 group hover:border-neon-purple/50 transition-all"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex gap-4">
                                        <div className="relative">
                                            <img src={senior.image} alt={senior.name} className="w-14 h-14 rounded-full border-2 border-white/10" />
                                            {senior.isOnline && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black"></div>}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white group-hover:text-neon-purple transition-colors">{senior.name}</h3>
                                            <p className="text-xs text-neon-blue">{senior.role}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-1 rounded-lg text-yellow-500 text-xs font-bold">
                                        <Star className="w-3 h-3 fill-current" />
                                        {senior.rating.toFixed(1)}
                                    </div>
                                </div>

                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                        <Building className="w-3 h-3" /> {senior.college}
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                        <GraduationCap className="w-3 h-3" /> {senior.degree} • {senior.stream}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {senior.skills.slice(0, 3).map(skill => (
                                        <span key={skill} className="text-[10px] bg-white/5 px-2 py-1 rounded-md text-gray-300">{skill}</span>
                                    ))}
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleChat(senior)}
                                        className="flex-1 py-2 bg-neon-purple text-white rounded-lg font-bold text-sm hover:bg-neon-pink transition-colors flex items-center justify-center gap-2"
                                    >
                                        <MessageSquare className="w-4 h-4" /> Chat
                                    </button>
                                    <button
                                        onClick={() => handleOpenFeedback(senior)}
                                        className="px-3 py-2 bg-white/10 rounded-lg hover:bg-white/20 text-white transition-colors"
                                        title="Give Feedback"
                                    >
                                        <Star className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-500 mt-2 text-center">{senior.feedbacks} reviews</p>
                            </motion.div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold text-white">Networking History</h3>
                        <button
                            onClick={handleDownloadHistory}
                            className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 text-sm transition-colors"
                        >
                            <Download className="w-4 h-4" /> Download Records
                        </button>
                    </div>

                    {history.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No networking history found.</div>
                    ) : (
                        <div className="space-y-4">
                            {history.map(item => (
                                <div key={item.id} className="bg-black/40 border border-white/10 rounded-xl p-4 flex justify-between items-center">
                                    <div className="flex gap-4 items-center">
                                        <img src={item.peerImage} className="w-10 h-10 rounded-full" />
                                        <div>
                                            <h4 className="font-bold text-white">{item.peerName}</h4>
                                            <p className="text-xs text-gray-400">Last: "{item.lastMessage}"</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-xs text-gray-500">{item.date}</div>
                                        <button
                                            onClick={() => handleRemoveHistory(item.id)}
                                            className="p-2 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                                            title="Remove from History"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Chat Modal */}
            <AnimatePresence>
                {activeChatPeer && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    >
                        <div className="bg-[#0f0f0f] border border-white/20 w-full max-w-md h-[600px] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
                            <div className="p-4 bg-zinc-900 border-b border-white/10 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <img src={activeChatPeer.image} className="w-10 h-10 rounded-full" />
                                    <div>
                                        <h4 className="font-bold text-white">{activeChatPeer.name}</h4>
                                        <p className="text-xs text-green-400">Online</p>
                                    </div>
                                </div>
                                <button onClick={() => setActiveChatPeer(null)} className="p-2 hover:bg-white/10 rounded-full"><X size={20} className="text-gray-400" /></button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50">
                                {chatMessages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                                        <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${msg.sender === "me" ? "bg-neon-purple text-white" : "bg-white/10 text-gray-200"}`}>
                                            <p>{msg.text}</p>
                                            <p className="text-[10px] opacity-60 text-right mt-1">{msg.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="p-4 bg-zinc-900 border-t border-white/10 flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Type a message..."
                                    className="flex-1 bg-black border border-white/10 rounded-full px-4 py-2 text-white text-sm focus:border-neon-purple outline-none"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button type="submit" disabled={!newMessage.trim()} className="p-2 bg-neon-purple rounded-full text-white hover:scale-105 disabled:opacity-50 transition-transform">
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Feedback Modal */}
            <AnimatePresence>
                {feedbackModalOpen && selectedSeniorForFeedback && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    >
                        <div className="bg-[#111] border border-white/20 rounded-2xl p-6 w-full max-w-sm">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-white">Rate {selectedSeniorForFeedback.name}</h3>
                                <button onClick={() => setFeedbackModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                            </div>

                            <div className="flex justify-center gap-2 mb-6">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className="transition-transform hover:scale-110"
                                    >
                                        <Star
                                            size={32}
                                            className={`${rating >= star ? "fill-yellow-400 text-yellow-400" : "text-gray-600"} transition-colors`}
                                        />
                                    </button>
                                ))}
                            </div>

                            <textarea
                                placeholder="Write a positive comment..."
                                className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-neon-purple outline-none h-24 resize-none mb-4"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />

                            <button
                                onClick={handleSubmitFeedback}
                                disabled={rating === 0}
                                className="w-full py-3 bg-neon-purple text-white font-bold rounded-xl hover:bg-neon-pink transition-colors disabled:opacity-50"
                            >
                                Submit Feedback
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Join as Senior Modal */}
            <AnimatePresence>
                {isJoinModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    >
                        <div className="bg-[#111] border border-white/20 rounded-2xl p-6 w-full max-w-lg">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <UserPlus className="text-neon-cyan" /> Join as Senior Mentor
                                </h3>
                                <button onClick={() => setIsJoinModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                            </div>

                            <form onSubmit={handleJoinSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Full Name</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                                            placeholder="John Doe"
                                            value={joinForm.name}
                                            onChange={(e) => setJoinForm({ ...joinForm, name: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">College</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                                            placeholder="IIT Bombay"
                                            value={joinForm.college}
                                            onChange={(e) => setJoinForm({ ...joinForm, college: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Year</label>
                                        <select
                                            className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                                            value={joinForm.year}
                                            onChange={(e) => setJoinForm({ ...joinForm, year: e.target.value })}
                                        >
                                            <option>3rd Year</option>
                                            <option>4th Year</option>
                                            <option>Masters</option>
                                            <option>Alumni</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Stream</label>
                                        <input
                                            required
                                            type="text"
                                            className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                                            placeholder="Computer Science"
                                            value={joinForm.stream}
                                            onChange={(e) => setJoinForm({ ...joinForm, stream: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Skills (comma separated)</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none"
                                        placeholder="React, Python, System Design"
                                        value={joinForm.skills}
                                        onChange={(e) => setJoinForm({ ...joinForm, skills: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Bio / Mentorship Goal</label>
                                    <textarea
                                        required
                                        className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none resize-none h-20"
                                        placeholder="I can help with..."
                                        value={joinForm.bio}
                                        onChange={(e) => setJoinForm({ ...joinForm, bio: e.target.value })}
                                    />
                                </div>

                                <button type="submit" className="w-full py-3 bg-neon-cyan text-black font-bold rounded-xl hover:bg-cyan-400 transition-colors mt-2">
                                    Register as Mentor
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
