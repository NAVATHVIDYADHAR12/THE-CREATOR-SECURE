"use client";

import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import AIBot from "@/components/AIBot";
import { Search, Filter, Users, Heart, MessageCircle, Share2, Sparkles, UserPlus, Check, Clock, Video, Play } from "lucide-react";
import FloatingChatWidget from "@/components/FloatingChatWidget";
import ScheduleMeetingModal from "@/components/ScheduleMeetingModal";
import DiscussionClips from "@/components/DiscussionClips";
import { motion, AnimatePresence } from "framer-motion";

export default function NetworkingPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedInterest, setSelectedInterest] = useState("All Interests");
    const [activeTab, setActiveTab] = useState<"discover" | "connections" | "requests" | "clips">("discover");
    const [connectionStates, setConnectionStates] = useState<Record<number, string>>({});
    const [generatedIcebreaker, setGeneratedIcebreaker] = useState<{ id: number, text: string } | null>(null);

    // Collaboration State
    const [activeChats, setActiveChats] = useState<number[]>([]); // Array of peer IDs
    const [minimizedChats, setMinimizedChats] = useState<number[]>([]);

    // Meeting State
    const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
    const [meetingPeer, setMeetingPeer] = useState<(typeof peers)[0] | null>(null);

    const handleOpenChat = (peerId: number) => {
        if (!activeChats.includes(peerId)) {
            setActiveChats(prev => [...prev, peerId]);
        }
        // If minimized, un-minimize
        if (minimizedChats.includes(peerId)) {
            setMinimizedChats(prev => prev.filter(id => id !== peerId));
        }
    };

    const handleCloseChat = (peerId: number) => {
        setActiveChats(prev => prev.filter(id => id !== peerId));
        setMinimizedChats(prev => prev.filter(id => id !== peerId));
    };

    const handleMinimizeChat = (peerId: number) => {
        if (minimizedChats.includes(peerId)) {
            setMinimizedChats(prev => prev.filter(id => id !== peerId));
        } else {
            setMinimizedChats(prev => [...prev, peerId]);
        }
    };

    const handleOpenMeeting = (peer: typeof peers[0]) => {
        setMeetingPeer(peer);
        setIsMeetingModalOpen(true);
    };

    const handleAddToTeam = (peer: typeof peers[0]) => {
        alert(`Invitation sent to ${peer.name} to join your Team!`);
    };

    // Extended Mock Data
    const peers = [
        {
            id: 1,
            name: "David Kim",
            role: "Product Manager",
            college: "UC Berkeley",
            interests: ["Startups", "FinTech", "Product Design"],
            mutuals: 12,
            image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
            status: "none"
        },
        {
            id: 2,
            name: "Priya Patel",
            role: "Data Scientist",
            college: "IIIT Hyderabad",
            interests: ["AI Ethics", "Big Data", "Research"],
            mutuals: 8,
            image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200",
            status: "none"
        },
        {
            id: 3,
            name: "James Wilson",
            role: "Cybersecurity Analyst",
            college: "Georgia Tech",
            interests: ["Network Security", "CTF", "Ethical Hacking"],
            mutuals: 5,
            image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
            status: "connected"
        },
        {
            id: 4,
            name: "Sophia Lee",
            role: "Game Developer",
            college: "USC",
            interests: ["Unity", "VR/AR", "Game Design"],
            mutuals: 15,
            image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
            status: "pending"
        },
        {
            id: 5,
            name: "Rahul Sharma",
            role: "Full Stack Dev",
            college: "IIT Bombay",
            interests: ["React", "Node.js", "Web3"],
            mutuals: 20,
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
            status: "none"
        },
        {
            id: 6,
            name: "Emma Watson",
            role: "UI/UX Designer",
            college: "Parsons",
            interests: ["Figma", "Design Systems", "Prototyping"],
            mutuals: 3,
            image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200",
            status: "none"
        }
    ];

    const filteredPeers = useMemo(() => {
        return peers.filter(peer => {
            const matchesSearch = peer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                peer.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                peer.college.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesInterest = selectedInterest === "All Interests" || peer.interests.includes(selectedInterest);

            // Tab Logic
            if (activeTab === "connections") return peer.status === "connected" && matchesSearch;
            if (activeTab === "requests") return peer.status === "pending" && matchesSearch; // Simulating requests as pending for now

            return matchesSearch && matchesInterest; // Discover shows all matching
        });
    }, [searchQuery, selectedInterest, activeTab]);

    const handleConnect = (id: number) => {
        console.log("Connect clicked for ID:", id);
        setConnectionStates(prev => {
            if (prev[id]) return prev; // Prevent re-update if already pending/connected
            return { ...prev, [id]: "pending" };
        });
    };

    const handleGenerateIcebreaker = (peer: typeof peers[0]) => {
        // Simulated AI Generation
        const message = `Hey ${peer.name.split(" ")[0]}! I noticed you're also into ${peer.interests[0]}. I'd love to connect and chat about it!`;
        setGeneratedIcebreaker({ id: peer.id, text: message });

        // Auto-hide after 5 seconds
        setTimeout(() => setGeneratedIcebreaker(null), 5000);
    };

    return (
        <main className="min-h-screen bg-neon-dark text-white selection:bg-neon-cyan selection:text-neon-dark">
            <Navbar />
            <AIBot />

            <div className="pt-24 px-4 pb-20 max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-6xl font-bold mb-4">
                        Expand Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">Network</span>
                    </h1>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        Connect with peers from other colleges, share ideas, and grow your professional circle.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex justify-center mb-8">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-1 flex gap-1">
                        {(["discover", "connections", "requests", "clips"] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-2 rounded-lg text-sm font-bold capitalize transition-all ${activeTab === tab
                                    ? "bg-neon-blue text-black shadow-lg"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search & Filters */}
                {activeTab !== "clips" && (
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-12 backdrop-blur-sm">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name, interest, or college..."
                                    className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-2">
                                <select
                                    className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50 cursor-pointer"
                                    value={selectedInterest}
                                    onChange={(e) => setSelectedInterest(e.target.value)}
                                >
                                    <option>All Interests</option>
                                    <option>Startups</option>
                                    <option>AI Ethics</option>
                                    <option>Game Design</option>
                                    <option>React</option>
                                    <option>Design Systems</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Content Area */}
                {activeTab === "clips" ? (
                    <DiscussionClips />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <AnimatePresence>
                            {filteredPeers.map((peer, index) => {
                                const status = connectionStates[peer.id] || peer.status;

                                return (
                                    <motion.div
                                        key={peer.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-neon-blue/50 transition-all group relative overflow-hidden flex flex-col"
                                    >
                                        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-neon-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                        <div className="relative z-10 flex flex-col items-center text-center flex-1">
                                            <div className="relative mb-4">
                                                <img
                                                    src={peer.image}
                                                    alt={peer.name}
                                                    className="w-24 h-24 rounded-full object-cover border-4 border-black group-hover:border-neon-blue transition-colors"
                                                />
                                                <div className="absolute bottom-0 right-0 w-6 h-6 bg-white rounded-full flex items-center justify-center border-2 border-black">
                                                    <Users className="w-3 h-3 text-black" />
                                                </div>
                                            </div>

                                            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-neon-cyan transition-colors">
                                                {peer.name}
                                            </h3>
                                            <p className="text-sm text-neon-blue mb-2">{peer.role}</p>
                                            <p className="text-xs text-gray-400 mb-4">{peer.college}</p>

                                            <div className="flex flex-wrap justify-center gap-2 mb-6">
                                                {peer.interests.slice(0, 3).map((interest, idx) => (
                                                    <span key={idx} className="text-xs text-gray-300 bg-white/10 px-2 py-1 rounded-full">
                                                        {interest}
                                                    </span>
                                                ))}
                                            </div>

                                            <div className="mt-auto w-full space-y-2">
                                                {status === "connected" ? (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleOpenChat(peer.id)}
                                                            className="flex-1 py-2 bg-white/10 text-white rounded-xl font-bold text-sm hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
                                                        >
                                                            <MessageCircle className="w-4 h-4" />
                                                            Message
                                                        </button>
                                                        <button
                                                            onClick={() => handleOpenMeeting(peer)}
                                                            className="p-2 bg-white/10 text-neon-purple rounded-xl hover:bg-white/20 transition-colors"
                                                            title="Schedule Video Call"
                                                        >
                                                            <Video className="w-5 h-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleAddToTeam(peer)}
                                                            className="p-2 bg-white/10 text-neon-cyan rounded-xl hover:bg-white/20 transition-colors"
                                                            title="Add to Team"
                                                        >
                                                            <UserPlus className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                ) : status === "pending" ? (
                                                    <button disabled className="w-full py-2 bg-white/5 text-gray-400 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-not-allowed">
                                                        <Clock className="w-4 h-4" />
                                                        Pending
                                                    </button>
                                                ) : (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleConnect(peer.id)}
                                                            className="flex-1 py-2 bg-neon-blue text-black rounded-xl font-bold text-sm hover:bg-neon-cyan transition-colors flex items-center justify-center gap-2"
                                                        >
                                                            <UserPlus className="w-4 h-4" />
                                                            Connect
                                                        </button>
                                                        <button
                                                            onClick={() => handleGenerateIcebreaker(peer)}
                                                            className="p-2 bg-neon-purple/20 text-neon-purple rounded-xl hover:bg-neon-purple/40 transition-colors"
                                                            title="Generate AI Icebreaker"
                                                        >
                                                            <Sparkles className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <p className="mt-4 text-xs text-gray-500">
                                                {peer.mutuals} mutual connections
                                            </p>
                                        </div>

                                        {/* AI Icebreaker Toast */}
                                        <AnimatePresence>
                                            {generatedIcebreaker?.id === peer.id && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 10 }}
                                                    className="absolute bottom-0 left-0 right-0 bg-black/90 backdrop-blur-md p-4 border-t border-neon-purple/50 z-20"
                                                >
                                                    <div className="flex items-start gap-2">
                                                        <Sparkles className="w-4 h-4 text-neon-purple mt-1 flex-shrink-0" />
                                                        <div>
                                                            <p className="text-xs text-neon-purple font-bold mb-1">AI Icebreaker</p>
                                                            <p className="text-xs text-gray-300 italic">"{generatedIcebreaker.text}"</p>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}

                {/* Floating Chat Widgets */}
                <div className="fixed bottom-0 right-4 flex gap-4 pr-16 items-end pointer-events-none z-[50]">
                    {activeChats.map(chatId => {
                        const peer = peers.find(p => p.id === chatId);
                        if (!peer) return null;
                        return (
                            <div key={chatId} className="pointer-events-auto">
                                <FloatingChatWidget
                                    peer={peer}
                                    onClose={() => handleCloseChat(chatId)}
                                    onMinimize={() => handleMinimizeChat(chatId)}
                                    isMinimized={minimizedChats.includes(chatId)}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* Modals */}
                <ScheduleMeetingModal
                    isOpen={isMeetingModalOpen}
                    onClose={() => setIsMeetingModalOpen(false)}
                    peer={meetingPeer}
                />
            </div>
        </main>
    );
}
