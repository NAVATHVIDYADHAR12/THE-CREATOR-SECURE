"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    PenTool,
    Search,
    DollarSign,
    Clock,
    CheckCircle,
    MessageSquare,
    Upload,
    Download,
    Video,
    Calendar,
    X,
    Send,
    FileText,
    Briefcase,
    Filter
} from "lucide-react";

// --- Types ---
type WorkCategory = "Notes" | "Assignment" | "Project" | "Research";
type WorkStatus = "Open" | "In Progress" | "Submitted" | "Completed";

interface WorkItem {
    id: string;
    title: string;
    category: WorkCategory;
    description: string;
    price: number;
    deadline: string;
    postedBy: string; // "You" or other
    worker?: string; // "You" or other
    status: WorkStatus;
    submissionUrl?: string; // Mock URL
    isPaid?: boolean;
}

interface ChatMessage {
    id: string;
    sender: "me" | "other";
    text: string;
    time: string;
}

// --- Mock Data ---
const MOCK_WORKS: WorkItem[] = [
    {
        id: "1",
        title: "Calculus II Handwritten Notes",
        category: "Notes",
        description: "Need neat, handwritten notes for Modules 3 & 4 of Calculus II. Must include solved examples.",
        price: 500,
        deadline: "2024-12-20",
        postedBy: "Rahul Verma",
        status: "Open"
    },
    {
        id: "2",
        title: "Python Data Analysis Project",
        category: "Project",
        description: "Create a Jupyter notebook analyzing the Titanic dataset. Include visualization and summary stats.",
        price: 1200,
        deadline: "2024-12-25",
        postedBy: "Sneha Gupta",
        status: "Open"
    },
    {
        id: "3",
        title: "History Assignment: Industrial Revolution",
        category: "Assignment",
        description: "Write a 1000-word essay on the impact of the Industrial Revolution on urban planning.",
        price: 300,
        deadline: "2024-12-18",
        postedBy: "You",
        worker: "Arjun K.",
        status: "In Progress"
    }
];

export default function WorkExchange() {
    // --- State ---
    const [viewMode, setViewMode] = useState<"post" | "find" | "dashboard">("find");

    // Wallet Sync with Main Wallet Page
    const [walletBalance, setWalletBalance] = useState(2500); // Fallback

    // Load Wallet Balance
    useEffect(() => {
        if (typeof window !== "undefined") {
            const savedWallet = localStorage.getItem("wallet_data");
            if (savedWallet) {
                const parsed = JSON.parse(savedWallet);
                setWalletBalance(parsed.balance || 0);
            }
        }
    }, []);

    const [works, setWorks] = useState<WorkItem[]>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("work_exchange_items");
            if (saved) return JSON.parse(saved);
        }
        return MOCK_WORKS;
    });

    // Form State
    const [newWork, setNewWork] = useState({
        title: "",
        category: "Notes" as WorkCategory,
        description: "",
        price: "",
        deadline: ""
    });

    // Chat State
    const [activeChatWorkId, setActiveChatWorkId] = useState<string | null>(null);
    const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});
    const [newMessage, setNewMessage] = useState("");
    const chatScrollRef = useRef<HTMLDivElement>(null);

    // Call Booking State
    const [isBookCallModalOpen, setIsBookCallModalOpen] = useState(false);
    const [callDetails, setCallDetails] = useState({ topic: "", date: "", time: "" });
    const [meetingHistory, setMeetingHistory] = useState<{ id: string; topic: string; date: string; recordingUrl?: string }[]>([]);


    // --- Persistence ---
    useEffect(() => {
        localStorage.setItem("work_exchange_items", JSON.stringify(works));
    }, [works]);


    // --- Handlers ---

    const handlePostWork = (e: React.FormEvent) => {
        e.preventDefault();
        const work: WorkItem = {
            id: Date.now().toString(),
            title: newWork.title,
            category: newWork.category,
            description: newWork.description,
            price: Number(newWork.price),
            deadline: newWork.deadline,
            postedBy: "You",
            status: "Open"
        };
        setWorks([work, ...works]);
        setViewMode("dashboard");
        setNewWork({ title: "", category: "Notes", description: "", price: "", deadline: "" });
    };

    const handleAcceptWork = (id: string) => {
        setWorks(prev => prev.map(w => w.id === id ? { ...w, status: "In Progress", worker: "You" } : w));
        setViewMode("dashboard");
    };

    const handleSubmitWork = (id: string) => {
        // Simulate file upload
        setTimeout(() => {
            setWorks(prev => prev.map(w => w.id === id ? { ...w, status: "Submitted", submissionUrl: "mock_submission.pdf" } : w));
        }, 1000);
    };

    const handlePayAndDownload = (id: string, price: number) => {
        if (walletBalance >= price) {
            const newBalance = walletBalance - price;
            setWalletBalance(newBalance);

            // Update Global Wallet Storage
            if (typeof window !== "undefined") {
                const savedWallet = localStorage.getItem("wallet_data");
                let walletData = savedWallet ? JSON.parse(savedWallet) : { balance: 0, transactions: [] };

                walletData.balance = newBalance;
                walletData.transactions.unshift({
                    id: Date.now(),
                    type: "debit",
                    title: `Work Payment: ${works.find(w => w.id === id)?.title || 'Work Exchange'}`,
                    date: new Date().toLocaleString(),
                    amount: price,
                    status: "Completed"
                });

                localStorage.setItem("wallet_data", JSON.stringify(walletData));
            }

            setWorks(prev => prev.map(w => w.id === id ? { ...w, status: "Completed", isPaid: true } : w));
            alert("Payment Successful! Downloading file...");
            // Simulate download
        } else {
            alert("Insufficient Wallet Balance!");
        }
    };

    const handleBookCall = (e: React.FormEvent) => {
        e.preventDefault();
        const newMeeting = {
            id: Date.now().toString(),
            topic: callDetails.topic,
            date: `${callDetails.date} at ${callDetails.time}`,
            recordingUrl: "" // Initially empty
        };
        setMeetingHistory([newMeeting, ...meetingHistory]);
        setIsBookCallModalOpen(false);
        setCallDetails({ topic: "", date: "", time: "" });
        alert("Call Booked! You will see it in your history.");
    };

    const handleJoinMeeting = (id: string) => {
        const confirm = window.confirm("Join Zoom Meeting now?");
        if (confirm) {
            // Simulate meeting
            alert("Taking you to Zoom Meeting...");

            // Simulate Call End and Recording Generation
            setTimeout(() => {
                const recordingLink = "https://zoom.us/rec/share/mock_rec_" + Date.now();
                setMeetingHistory(prev => prev.map(m => m.id === id ? { ...m, recordingUrl: recordingLink } : m));
                alert("Meeting Ended. Recording has been saved to your history.");
            }, 3000); // 3 seconds simulation
        }
    };

    // Chat Handlers
    const openChat = (workId: string) => {
        setActiveChatWorkId(workId);
        if (!chatMessages[workId]) {
            setChatMessages(prev => ({
                ...prev,
                [workId]: [{ id: "1", sender: "other", text: "Hi, let's discuss the requirements.", time: "Now" }]
            }));
        }
    };

    const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChatWorkId) return;

        const msg: ChatMessage = { id: Date.now().toString(), sender: "me", text: newMessage, time: "Now" };
        setChatMessages(prev => ({
            ...prev,
            [activeChatWorkId]: [...(prev[activeChatWorkId] || []), msg]
        }));
        setNewMessage("");

        // Mock reply
        setTimeout(() => {
            setChatMessages(prev => ({
                ...prev,
                [activeChatWorkId]: [...(prev[activeChatWorkId] || []), { id: Date.now().toString(), sender: "other", text: "Got it, working on it!", time: "Now" }]
            }));
        }, 1500);
    };


    // Derived Data
    const openWorks = works.filter(w => w.status === "Open" && w.postedBy !== "You");
    const myPostedWorks = works.filter(w => w.postedBy === "You");
    const myJobs = works.filter(w => w.worker === "You");

    return (
        <div className="min-h-screen text-white p-4 max-w-6xl mx-auto">

            {/* --- Header / Navigation --- */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-bold flex items-center gap-2">
                        <PenTool className="text-yellow-400" /> Work Exchange
                    </h2>
                    <p className="text-gray-400 text-sm">Post needs, find work, earn money.</p>
                </div>

                <div className="flex items-center gap-4 bg-white/5 p-2 rounded-full border border-white/10">
                    <button
                        onClick={() => setViewMode("find")}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition ${viewMode === 'find' ? "bg-yellow-400 text-black" : "text-gray-400"}`}
                    >
                        Find Work
                    </button>
                    <button
                        onClick={() => setViewMode("post")}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition ${viewMode === 'post' ? "bg-yellow-400 text-black" : "text-gray-400"}`}
                    >
                        Post Work
                    </button>
                    <button
                        onClick={() => setViewMode("dashboard")}
                        className={`px-4 py-2 rounded-full text-sm font-bold transition ${viewMode === 'dashboard' ? "bg-yellow-400 text-black" : "text-gray-400"}`}
                    >
                        My Dashboard
                    </button>
                </div>

                <div className="flex items-center gap-2 bg-green-500/20 px-4 py-2 rounded-xl border border-green-500/30">
                    <DollarSign className="text-green-400" size={20} />
                    <span className="font-bold text-green-400">₹{walletBalance}</span>
                </div>
            </div>


            {/* --- FIND WORK VIEW --- */}
            {viewMode === "find" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {openWorks.length === 0 ? (
                        <div className="col-span-full text-center py-20 text-gray-500">No open work available right now.</div>
                    ) : (
                        openWorks.map(work => (
                            <motion.div
                                key={work.id}
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                className="bg-[#0f0f0f] border border-white/10 rounded-xl p-6 hover:border-yellow-400/50 transition-colors"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`text-xs px-2 py-1 rounded bg-white/10 text-gray-300`}>{work.category}</span>
                                    <span className="text-green-400 font-bold flex items-center"><DollarSign size={14} /> {work.price}</span>
                                </div>
                                <h3 className="text-xl font-bold mb-2">{work.title}</h3>
                                <p className="text-gray-400 text-sm mb-4 line-clamp-3">{work.description}</p>
                                <div className="flex items-center gap-2 text-xs text-gray-500 mb-6">
                                    <Clock size={14} /> Deadline: {work.deadline}
                                </div>
                                <button
                                    onClick={() => handleAcceptWork(work.id)}
                                    className="w-full bg-white/10 hover:bg-yellow-400 hover:text-black py-2 rounded-lg font-bold transition-all"
                                >
                                    Accept & Earn
                                </button>
                            </motion.div>
                        ))
                    )}
                </div>
            )}


            {/* --- POST WORK VIEW --- */}
            {viewMode === "post" && (
                <div className="max-w-2xl mx-auto bg-[#0f0f0f] border border-white/10 rounded-2xl p-8">
                    <h3 className="text-2xl font-bold mb-6">Post a New Requirement</h3>
                    <form onSubmit={handlePostWork} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-gray-400 text-sm mb-2">Category</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-yellow-400"
                                    value={newWork.category}
                                    onChange={(e) => setNewWork({ ...newWork, category: e.target.value as WorkCategory })}
                                >
                                    <option value="Notes">Notes</option>
                                    <option value="Assignment">Assignment</option>
                                    <option value="Project">Project</option>
                                    <option value="Research">Research</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-gray-400 text-sm mb-2">Budget (₹)</label>
                                <input
                                    type="number" required placeholder="500"
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-yellow-400"
                                    value={newWork.price}
                                    onChange={(e) => setNewWork({ ...newWork, price: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Title</label>
                            <input
                                type="text" required placeholder="e.g. Physics Chapter 3 Notes"
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-yellow-400"
                                value={newWork.title}
                                onChange={(e) => setNewWork({ ...newWork, title: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Detailed Description</label>
                            <textarea
                                required placeholder="Describe what you need..."
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-yellow-400 h-32 resize-none"
                                value={newWork.description}
                                onChange={(e) => setNewWork({ ...newWork, description: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-gray-400 text-sm mb-2">Deadline</label>
                            <input
                                type="date" required
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-yellow-400"
                                value={newWork.deadline}
                                onChange={(e) => setNewWork({ ...newWork, deadline: e.target.value })}
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold py-3 rounded-lg hover:shadow-lg hover:shadow-yellow-400/20 transition-all"
                        >
                            Post Work
                        </button>
                    </form>
                </div>
            )}


            {/* --- DASHBOARD VIEW --- */}
            {viewMode === "dashboard" && (
                <div className="space-y-12">

                    {/* My Posted Jobs */}
                    <div>
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                            <Briefcase size={20} className="text-blue-400" /> Work I Posted
                        </h3>
                        <div className="space-y-4">
                            {myPostedWorks.length === 0 ? <p className="text-gray-500">You haven't posted any work.</p> : myPostedWorks.map(work => (
                                <div key={work.id} className="bg-[#0f0f0f] border border-white/10 rounded-xl p-6 flex flex-col md:flex-row justify-between md:items-center gap-4">
                                    <div>
                                        <h4 className="font-bold text-lg">{work.title}</h4>
                                        <div className="flex items-center gap-3 text-sm text-gray-400 mt-1">
                                            <span className="bg-white/5 px-2 py-0.5 rounded text-xs">{work.category}</span>
                                            <span>Status: <span className={`${work.status === 'Completed' ? 'text-green-400' : 'text-yellow-400'}`}>{work.status}</span></span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {/* Actions based on status */}
                                        {work.status === "In Progress" && (
                                            <button onClick={() => openChat(work.id)} className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg text-sm hover:bg-white/10">
                                                <MessageSquare size={16} /> Chat with Worker
                                            </button>
                                        )}
                                        {work.status === "Submitted" && !work.isPaid && (
                                            <div className="flex gap-2">
                                                <button onClick={() => window.open(work.submissionUrl)} className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg text-sm hover:bg-white/10">
                                                    <FileText size={16} /> View Work
                                                </button>
                                                <button
                                                    onClick={() => handlePayAndDownload(work.id, work.price)}
                                                    className="flex items-center gap-2 bg-green-500 text-black font-bold px-4 py-2 rounded-lg text-sm hover:bg-green-400"
                                                >
                                                    Pay & Download
                                                </button>
                                            </div>
                                        )}
                                        {work.status === "Completed" && (
                                            <button disabled className="flex items-center gap-2 bg-green-500/20 text-green-400 px-4 py-2 rounded-lg text-sm">
                                                <CheckCircle size={16} /> Completed
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* My Jobs (To Do) */}
                    <div>
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                            <PenTool size={20} className="text-yellow-400" /> Work I'm Doing
                        </h3>
                        <div className="space-y-4">
                            {myJobs.length === 0 ? <p className="text-gray-500">You haven't accepted any work.</p> : myJobs.map(work => (
                                <div key={work.id} className="bg-[#0f0f0f] border border-white/10 rounded-xl p-6 flex flex-col md:flex-row justify-between md:items-center gap-4">
                                    <div>
                                        <h4 className="font-bold text-lg">{work.title}</h4>
                                        <div className="flex items-center gap-3 text-sm text-gray-400 mt-1">
                                            <span className="text-green-400 flex items-center gap-1"><DollarSign size={12} />{work.price}</span>
                                            <span>Due: {work.deadline}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button onClick={() => openChat(work.id)} className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg text-sm hover:bg-white/10">
                                            <MessageSquare size={16} /> Chat
                                        </button>
                                        {work.status === "In Progress" && (
                                            <button
                                                onClick={() => handleSubmitWork(work.id)}
                                                className="flex items-center gap-2 bg-blue-500 text-white font-bold px-4 py-2 rounded-lg text-sm hover:bg-blue-600"
                                            >
                                                <Upload size={16} /> Submit Work
                                            </button>
                                        )}
                                        {work.status === "Submitted" && (
                                            <span className="text-yellow-400 text-sm">Waiting for Payment...</span>
                                        )}
                                        {work.isPaid && (
                                            <span className="text-green-400 text-sm flex items-center gap-1"><CheckCircle size={14} /> Paid</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Meeting History (Book a Call) */}
                    <div className="pt-8 border-t border-white/10">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Video size={20} className="text-red-400" /> Book Call & History
                            </h3>
                            <button
                                onClick={() => setIsBookCallModalOpen(true)}
                                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-sm transition"
                            >
                                Book a Call
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {meetingHistory.length === 0 ? <p className="text-gray-500 col-span-full">No calls booked.</p> : meetingHistory.map(meeting => (
                                <div key={meeting.id} className="bg-white/5 p-4 rounded-xl border border-white/10">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold">{meeting.topic}</h4>
                                            <p className="text-gray-400 text-xs">{meeting.date}</p>
                                        </div>
                                        <div className="flex flex-col gap-2 items-end">
                                            {!meeting.recordingUrl ? (
                                                <button
                                                    onClick={() => handleJoinMeeting(meeting.id)}
                                                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                                                >
                                                    <Video size={12} /> Join Meet
                                                </button>
                                            ) : (
                                                <a href={meeting.recordingUrl} target="_blank" className="text-xs text-green-400 hover:underline flex items-center gap-1 font-bold">
                                                    <CheckCircle size={12} /> Recording
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            )}


            {/* --- MODALS & OVERLAYS --- */}

            {/* Book Call Modal */}
            <AnimatePresence>
                {isBookCallModalOpen && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-[#0f0f0f] border border-white/10 rounded-2xl w-full max-w-sm p-6 relative"
                        >
                            <button onClick={() => setIsBookCallModalOpen(false)} className="absolute right-4 top-4 text-gray-400 hover:text-white"><X size={20} /></button>
                            <h3 className="text-xl font-bold text-white mb-6">Book a 1:1 Call</h3>
                            <form onSubmit={handleBookCall} className="space-y-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Topic</label>
                                    <input required type="text" value={callDetails.topic} onChange={(e) => setCallDetails({ ...callDetails, topic: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none" placeholder="e.g. Project Doubts" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Date</label>
                                        <input required type="date" value={callDetails.date} onChange={(e) => setCallDetails({ ...callDetails, date: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Time</label>
                                        <input required type="time" value={callDetails.time} onChange={(e) => setCallDetails({ ...callDetails, time: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white outline-none" />
                                    </div>
                                </div>
                                <p className="text-xs text-gray-400">Rate: ₹50 / 30 mins</p>
                                <button type="submit" className="w-full bg-red-500 text-white font-bold py-2 rounded-xl hover:bg-red-600 transition">Confirm Booking</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Chat Overlay */}
            <AnimatePresence>
                {activeChatWorkId && (
                    <motion.div
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "100%", opacity: 0 }}
                        className="fixed bottom-0 right-4 md:right-10 w-full md:w-80 bg-[#0f0f0f] border border-white/10 rounded-t-2xl shadow-2xl z-50 flex flex-col max-h-[450px] h-[60vh]"
                    >
                        <div className="p-3 border-b border-white/10 flex items-center justify-between bg-zinc-900 rounded-t-2xl">
                            <h4 className="font-bold text-white text-sm">Work Chat</h4>
                            <button onClick={() => setActiveChatWorkId(null)}><X size={18} className="text-gray-400 hover:text-white" /></button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50" ref={chatScrollRef}>
                            {chatMessages[activeChatWorkId]?.map(msg => (
                                <div key={msg.id} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${msg.sender === "me" ? "bg-yellow-400 text-black" : "bg-white/10 text-gray-200"}`}>
                                        <p>{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <form onSubmit={sendMessage} className="p-3 border-t border-white/10 bg-zinc-900 flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 bg-black border border-white/10 rounded-full px-3 py-1.5 text-xs text-white focus:border-yellow-400 outline-none"
                            />
                            <button type="submit" className="p-2 bg-yellow-400 text-black rounded-full hover:scale-105">
                                <Send size={14} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
