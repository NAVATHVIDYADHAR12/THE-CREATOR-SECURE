"use client";

import { useState, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Bell, MessageSquare, Send, Bot, Info, Clock, ArrowRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Mock Data for Updates
const updatesData = [
    {
        id: 1,
        eventId: "hackathon-1",
        eventName: "Global AI Hackathon",
        eventImage: "/images/hackathon.png",
        title: "Submission Deadline Extended!",
        content: "Due to high traffic on the submission portal, we are extending the project submission deadline by 2 hours. The new deadline is 11:59 PM PST.",
        timestamp: "10 mins ago",
        type: "Urgent"
    },
    {
        id: 2,
        eventId: "summit-1",
        eventName: "Future Tech Summit",
        eventImage: "/images/summit.png",
        title: "Keynote Speaker Change",
        content: "We are excited to announce that Dr. Sarah Connor will be replacing the opening keynote speaker. She will be talking about 'The Future of AGI'.",
        timestamp: "1 hour ago",
        type: "Info"
    },
    {
        id: 3,
        eventId: "workshop-1",
        eventName: "AI Model Training Workshop",
        eventImage: "/images/workshop.png",
        title: "Prerequisites Updated",
        content: "Please ensure you have Python 3.9+ and PyTorch installed before joining the session. We have sent an email with the setup guide.",
        timestamp: "3 hours ago",
        type: "Reminder"
    },
    {
        id: 4,
        eventId: "competition-1",
        eventName: "National Coding Championship",
        eventImage: "/images/competition.png",
        title: "Round 1 Results Announced",
        content: "The results for Round 1 are now live on the leaderboard. Top 50 teams qualify for the finals in Chennai.",
        timestamp: "5 hours ago",
        type: "Result"
    }
];

export default function UpdatesPage() {
    const [chatOpen, setChatOpen] = useState(true); // Open by default on this page
    const [messages, setMessages] = useState([
        { role: "bot", content: "Hello! I'm your Event Updates Agent. I know everything about the latest announcements. Ask me anything!", sources: [] as string[] }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;

        const userMsg = { role: "user", content: input, sources: [] };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsTyping(true);

        // Simple Agentic Logic
        setTimeout(() => {
            const lowerInput = input.toLowerCase();
            let response = "I couldn't find specific information about that in the recent updates.";
            let sources: string[] = [];

            // Search logic
            const relevantUpdates = updatesData.filter(u =>
                u.content.toLowerCase().includes(lowerInput) ||
                u.title.toLowerCase().includes(lowerInput) ||
                u.eventName.toLowerCase().includes(lowerInput)
            );

            if (relevantUpdates.length > 0) {
                const topUpdate = relevantUpdates[0];
                response = `I found an update regarding that for **${topUpdate.eventName}**.`;
                sources = [topUpdate.content]; // The "Citation"
            } else if (lowerInput.includes("deadline")) {
                const deadlineUpdate = updatesData.find(u => u.content.toLowerCase().includes("deadline"));
                if (deadlineUpdate) {
                    response = "Yes, there is an update about a deadline extension.";
                    sources = [deadlineUpdate.content];
                }
            } else if (lowerInput.includes("speaker")) {
                const speakerUpdate = updatesData.find(u => u.content.toLowerCase().includes("speaker"));
                if (speakerUpdate) {
                    response = "There has been a change in the keynote speaker lineup.";
                    sources = [speakerUpdate.content];
                }
            }

            setMessages(prev => [...prev, { role: "bot", content: response, sources }]);
            setIsTyping(false);
        }, 1500);
    };

    return (
        <main className="min-h-screen bg-neon-dark text-white selection:bg-neon-cyan selection:text-neon-dark">
            <Navbar />

            <div className="pt-24 px-4 pb-10 max-w-7xl mx-auto h-[calc(100vh-20px)] flex flex-col md:flex-row gap-6">

                {/* Left Side: Updates Feed */}
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                            <Bell className="w-8 h-8 text-neon-purple" />
                            Live <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">Updates</span>
                        </h1>
                        <p className="text-gray-400">Real-time announcements from all your favorite events.</p>
                    </div>

                    <div className="space-y-6">
                        {updatesData.map((update, idx) => (
                            <motion.div
                                key={update.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/10 transition-colors group"
                            >
                                <div className="flex items-start gap-4">
                                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-white/20">
                                        <img src={update.eventImage} alt={update.eventName} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-bold text-lg text-white group-hover:text-neon-cyan transition-colors">{update.title}</h3>
                                                <p className="text-sm text-neon-purple font-medium mb-1">{update.eventName}</p>
                                            </div>
                                            <span className="text-xs text-gray-500 flex items-center gap-1 bg-black/30 px-2 py-1 rounded-full">
                                                <Clock className="w-3 h-3" /> {update.timestamp}
                                            </span>
                                        </div>
                                        <p className="text-gray-300 mt-2 leading-relaxed">{update.content}</p>

                                        <div className="mt-4 flex gap-2">
                                            <span className={`text-xs px-2 py-1 rounded-md border ${update.type === 'Urgent' ? 'border-red-500/50 text-red-400 bg-red-500/10' :
                                                    update.type === 'Result' ? 'border-green-500/50 text-green-400 bg-green-500/10' :
                                                        'border-blue-500/50 text-blue-400 bg-blue-500/10'
                                                }`}>
                                                {update.type}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Right Side: Agentic Chatbot */}
                <div className={`fixed md:static inset-0 z-50 md:z-auto bg-black/90 md:bg-transparent flex flex-col transition-all duration-300 ${chatOpen ? 'translate-y-0' : 'translate-y-full md:translate-y-0'} md:w-[400px]`}>
                    <div className="bg-[#111] border border-white/10 rounded-2xl h-full flex flex-col shadow-2xl overflow-hidden">
                        {/* Chat Header */}
                        <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple p-[2px]">
                                    <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                                        <Bot className="w-5 h-5 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">Update Agent</h3>
                                    <p className="text-xs text-neon-cyan flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
                                        Online
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setChatOpen(false)} className="md:hidden p-2 text-gray-400 hover:text-white">
                                <ArrowRight className="w-5 h-5 rotate-90" />
                            </button>
                        </div>

                        {/* Chat Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] rounded-2xl p-4 ${msg.role === 'user'
                                            ? 'bg-neon-purple text-white rounded-tr-none'
                                            : 'bg-white/10 text-gray-200 rounded-tl-none'
                                        }`}>
                                        <p className="text-sm">{msg.content}</p>

                                        {/* Citations */}
                                        {msg.sources && msg.sources.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-white/10">
                                                <p className="text-xs font-bold text-neon-cyan mb-1 flex items-center gap-1">
                                                    <Info className="w-3 h-3" /> Source Verified:
                                                </p>
                                                {msg.sources.map((source, sIdx) => (
                                                    <div key={sIdx} className="text-xs text-gray-400 italic bg-black/30 p-2 rounded border-l-2 border-neon-cyan">
                                                        "{source}"
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white/10 rounded-2xl p-4 rounded-tl-none flex gap-1">
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100" />
                                        <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Chat Input */}
                        <div className="p-4 border-t border-white/10 bg-white/5">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Ask about updates..."
                                    className="w-full bg-black/50 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-neon-purple"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                />
                                <button
                                    onClick={handleSend}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-neon-purple rounded-lg text-white hover:bg-neon-pink transition-colors"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mobile Chat Toggle */}
                {!chatOpen && (
                    <button
                        onClick={() => setChatOpen(true)}
                        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-neon-purple rounded-full flex items-center justify-center shadow-lg shadow-neon-purple/30 z-50"
                    >
                        <MessageSquare className="w-6 h-6 text-white" />
                    </button>
                )}
            </div>
        </main>
    );
}
