"use client";

import React, { useState, useEffect, Suspense } from "react";
import {
    Search, Building2, Users, User, Briefcase, Star, MapPin, Globe,
    Award, Plus, X, CheckCircle, Rocket, Shield, Video, MessageSquare,
    Trash2, Download, ExternalLink, Filter, Laptop, Lock, ArrowLeft
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
// Dynamic imports to prevent SSR "Illegal Constructor" errors
const ChatInterface = dynamic(() => import("@/components/businessman/ChatInterface").then(mod => mod.ChatInterface), { ssr: false });
const VideoCallMock = dynamic(() => import("@/components/businessman/VideoCallMock").then(mod => mod.VideoCallMock), { ssr: false });

// --- MOCK DATA GENERATORS ---
const SECTORS = [
    "Technology", "Agriculture", "Finance", "Defence", "Research",
    "Innovations", "Enterprise", "Education", "Healthcare", "Logistics"
];

const SKILLS = [
    "Management", "Sales", "Marketing", "Legal", "Operations",
    "Product", "Finance", "Strategy"
];

// Mock Data
const MOCK_BUSINESSES = [
    {
        id: "b1", name: "AgriTech Solutions", sector: "Agriculture", website: "agritech.example.com",
        location: "California, USA", bio: "Revolutionizing farming with IoT sensors.",
        rating: 4.8, connected: false
    },
    {
        id: "b2", name: "CyberShield Defense", sector: "Defence", website: "cybershield.io",
        location: "Israel", bio: "Next-gen cybersecurity for national defence.",
        rating: 4.9, connected: false
    },
    {
        id: "b3", name: "FinFlow Systems", sector: "Finance", website: "finflow.net",
        location: "London, UK", bio: "Seamless cross-border payments for enterprise.",
        rating: 4.7, connected: false
    }
];

const MOCK_FREELANCERS = [
    { id: "f1", name: "Alex Chen", role: "Freelancer", skills: ["React", "Node.js"], rate: "$50/hr", connected: false },
    { id: "f2", name: "Sarah Jones", role: "Intern", skills: ["Marketing", "Social Media"], rate: "$15/hr", connected: false }
];

const MOCK_AGENCIES = [
    { id: "a1", name: "BrandHype", role: "Agency", expertise: "Marketing", connected: false },
    { id: "a2", name: "CodeCrafters", role: "Agency", expertise: "Development", connected: false }
];

// --- COMPONENTS ---

const BusinessCard = ({ item, onConnect, onChat, onVideo }: any) => (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#1a1f2e] border border-blue-500/20 rounded-xl p-6 hover:border-blue-500/50 transition relative group"
    >
        <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 relative overflow-hidden">
                    {/* Dynamic Favicon if website exists */}
                    {item.website ? (
                        <img
                            src={`https://www.google.com/s2/favicons?domain=${item.website}&sz=64`}
                            alt={item.name}
                            className="w-8 h-8 opacity-80"
                            onError={(e) => (e.currentTarget.style.display = 'none')}
                        />
                    ) : <Building2 className="text-blue-400" />}
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-100">{item.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-blue-400 mt-1">
                        <span className="bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">{item.sector || item.role}</span>
                        {item.location && <span className="text-gray-500">• {item.location}</span>}
                    </div>
                </div>
            </div>
            {item.rating && (
                <div className="flex items-center gap-1 text-amber-400 text-sm font-bold">
                    <Star size={14} fill="currentColor" /> {item.rating}
                </div>
            )}
        </div>

        <p className="text-gray-400 text-sm mb-6 line-clamp-2 min-h-[40px]">
            {item.bio || "Looking to connect with like-minded professionals."}
        </p>

        {item.website && (
            <div className="mb-6">
                <a href={`https://${item.website}`} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 flex items-center gap-1 hover:underline">
                    <Globe size={12} /> {item.website} <ExternalLink size={10} />
                </a>
            </div>
        )}

        <div className="grid grid-cols-2 gap-3">
            {item.connected ? (
                <>
                    <button onClick={() => onChat(item)} className="px-3 py-2 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600 hover:text-white transition flex items-center justify-center gap-2 text-sm font-bold">
                        <MessageSquare size={16} /> Chat
                    </button>
                    <button onClick={() => onVideo(item)} className="px-3 py-2 bg-purple-600/20 text-purple-400 rounded-lg hover:bg-purple-600 hover:text-white transition flex items-center justify-center gap-2 text-sm font-bold">
                        <Video size={16} /> Zoom
                    </button>
                </>
            ) : (
                <button onClick={() => onConnect(item)} className="col-span-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/20 transition font-bold text-sm">
                    Connect & Expand
                </button>
            )}
        </div>
    </motion.div>
);

function BusinessmanContent() {
    const searchParams = useSearchParams();
    const [activeTab, setActiveTab] = useState("Partner Businesses");
    const [searchQuery, setSearchQuery] = useState("");
    const [activeSector, setActiveSector] = useState("All");

    // Data State
    const [businesses, setBusinesses] = useState(MOCK_BUSINESSES);
    const [freelancers, setFreelancers] = useState(MOCK_FREELANCERS);
    const [agencies, setAgencies] = useState(MOCK_AGENCIES);
    const [myNetwork, setMyNetwork] = useState<any[]>([]);

    // Modals
    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [registerData, setRegisterData] = useState({ name: "", sector: "", website: "", bio: "" });
    const [activeChat, setActiveChat] = useState<any>(null);
    const [activeCall, setActiveCall] = useState<any>(null);

    // Initialize from LocalStorage
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedBiz = localStorage.getItem('biz_market_businesses');
            if (savedBiz) setBusinesses(JSON.parse(savedBiz));

            const savedNet = localStorage.getItem('biz_market_network');
            if (savedNet) setMyNetwork(JSON.parse(savedNet));
        }
    }, []);

    // Handling Connections
    const handleConnect = (item: any) => {
        const newItem = { ...item, connected: true, connectedSince: new Date().toISOString() };
        const updatedNetwork = [...myNetwork, newItem];
        setMyNetwork(updatedNetwork);
        localStorage.setItem('biz_market_network', JSON.stringify(updatedNetwork));

        // Update local list status
        if (item.sector) { // is business
            setBusinesses(prev => prev.map(b => b.id === item.id ? { ...b, connected: true } : b));
        }
        // ... similar for freelancers/agencies if we were persisting their state deeply
    };

    const handleRemoveConnection = (id: string) => {
        const updated = myNetwork.filter(item => item.id !== id);
        setMyNetwork(updated);
        localStorage.setItem('biz_market_network', JSON.stringify(updated));
    };

    // Filtering
    const getFilteredContent = () => {
        let content: any[] = [];
        if (activeTab === "Partner Businesses") content = businesses;
        if (activeTab === "Find Talent") content = freelancers;
        if (activeTab === "Find Agencies") content = agencies;

        return content.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.bio || "").toLowerCase().includes(searchQuery.toLowerCase());
            const matchesSector = activeSector === "All" || item.sector === activeSector;
            // For agencies/freelancers, activeSector check might be irrelevant or adapted
            const isRelevant = activeTab === "Partner Businesses" ? matchesSector : true;

            return matchesSearch && isRelevant;
        });
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        const newBiz = {
            id: Date.now().toString(),
            ...registerData,
            location: "Remote", // Default
            rating: 0,
            connected: false
        };
        const updated = [newBiz, ...businesses];
        setBusinesses(updated);
        localStorage.setItem('biz_market_businesses', JSON.stringify(updated));
        setIsRegisterOpen(false);
        setRegisterData({ name: "", sector: "", website: "", bio: "" });
    };

    return (
        <div className="min-h-screen bg-[#0a0f1c] text-white font-sans selection:bg-blue-500/30">
            {/* Render Chat/Video Modals */}
            <AnimatePresence>
                {activeChat && (
                    <ChatInterface
                        user={activeChat}
                        onClose={() => setActiveChat(null)}
                        onVideoStart={() => { setActiveChat(null); setActiveCall(activeChat); }}
                    />
                )}
                {activeCall && (
                    <VideoCallMock
                        user={activeCall}
                        onClose={() => setActiveCall(null)}
                    />
                )}
            </AnimatePresence>

            {/* Navbar Placeholder */}
            <div className="h-20 border-b border-white/5 bg-[#0d1221] fixed top-0 w-full z-40 flex items-center justify-between px-8">
                <div className="flex items-center gap-3">
                    <Link href="/meetup-marketplace" className="p-2 mr-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition">
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Briefcase className="text-white" />
                    </div>
                    <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
                        Businessman Ecosystem
                    </h1>
                </div>
                <div className="flex gap-4">
                    <Link href="/meetup-marketplace/businessman/secure-client" className="px-4 py-2 bg-indigo-900/20 text-indigo-400 border border-indigo-500/30 rounded-lg hover:bg-indigo-900/40 transition flex items-center gap-2">
                        <Lock size={16} /> Secure Market
                    </Link>
                    <Link href="/meetup-marketplace/businessman/secure-vault" className="px-4 py-2 bg-blue-900/20 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-900/40 transition flex items-center gap-2">
                        <Shield size={16} /> Secure Vault
                    </Link>
                    <button onClick={() => setIsRegisterOpen(true)} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition shadow-lg shadow-blue-900/20">
                        + Register Business
                    </button>
                </div>
            </div>

            <div className="pt-28 px-4 sm:px-8 max-w-7xl mx-auto">
                <div className="mb-10 text-center">
                    <h2 className="text-4xl font-bold text-gray-100 mb-2">Grow Your Empire</h2>
                    <p className="text-gray-400">Connect with strategic partners, agencies, and talent across the globe.</p>
                </div>

                {/* Main Controls */}
                <div className="bg-[#131826] border border-white/5 rounded-2xl p-4 mb-8 sticky top-24 z-30 shadow-2xl">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">

                        {/* Tabs */}
                        <div className="flex bg-[#0a0f1c] p-1 rounded-xl w-full md:w-auto overflow-x-auto">
                            {["Partner Businesses", "Find Talent", "Find Agencies", "My Network"].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-6 py-2.5 rounded-lg whitespace-nowrap text-sm font-bold transition-all ${activeTab === tab
                                        ? "bg-blue-600 text-white shadow-lg"
                                        : "text-gray-400 hover:text-white hover:bg-white/5"
                                        }`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Search */}
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search by name, sector, or needs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-[#0a0f1c] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:border-blue-500 focus:outline-none text-white"
                            />
                        </div>
                    </div>

                    {/* Sector Filters (Only for Business Tab) */}
                    {activeTab === "Partner Businesses" && (
                        <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2">
                            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase mr-2">
                                <Filter size={14} /> Sectors:
                            </div>
                            <button
                                onClick={() => setActiveSector("All")}
                                className={`px-3 py-1 rounded-full text-xs font-medium border transition ${activeSector === "All" ? "bg-blue-500/20 border-blue-500 text-blue-400" : "border-white/10 text-gray-400 hover:border-white/30"
                                    }`}
                            >
                                All
                            </button>
                            {SECTORS.map(sec => (
                                <button
                                    key={sec}
                                    onClick={() => setActiveSector(sec)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium border transition ${activeSector === sec ? "bg-blue-500/20 border-blue-500 text-blue-400" : "border-white/10 text-gray-400 hover:border-white/30"
                                        }`}
                                >
                                    {sec}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                    <AnimatePresence mode="popLayout">
                        {/* MY NETWORK VIEW */}
                        {activeTab === "My Network" ? (
                            myNetwork.length > 0 ? myNetwork.map(item => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    className="bg-[#1a1f2e] border border-green-500/20 rounded-xl p-6 relative group"
                                >
                                    <div className="absolute top-4 right-4">
                                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" title="Online" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-1">{item.name}</h3>
                                    <p className="text-xs text-green-400 mb-6 flex items-center gap-1">
                                        <CheckCircle size={12} /> Connected
                                    </p>

                                    <div className="space-y-3">
                                        <button className="w-full py-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg font-bold text-sm transition flex items-center justify-center gap-2">
                                            <MessageSquare size={16} /> Open Chat
                                            {/* Chat persistence would load here */}
                                        </button>
                                        <button className="w-full py-2 bg-purple-600/20 text-purple-400 hover:bg-purple-600 hover:text-white rounded-lg font-bold text-sm transition flex items-center justify-center gap-2">
                                            <Video size={16} /> Video Call
                                        </button>
                                        <Link href="/connect/agency/secure-vault" className="w-full py-2 bg-amber-600/20 text-amber-400 hover:bg-amber-600 hover:text-white rounded-lg font-bold text-sm transition flex items-center justify-center gap-2">
                                            <Shield size={16} /> Share Securely
                                        </Link>
                                    </div>

                                    <button
                                        onClick={() => handleRemoveConnection(item.id)}
                                        className="mt-6 text-xs text-red-400 hover:text-red-300 flex items-center justify-center gap-1 w-full opacity-50 hover:opacity-100 transition"
                                    >
                                        <Trash2 size={12} /> Remove Connection
                                    </button>
                                </motion.div>
                            )) : (
                                <div className="col-span-full py-20 text-center">
                                    <Users size={48} className="mx-auto text-gray-600 mb-4" />
                                    <p className="text-gray-400">Your network is empty. Connect with businesses to start.</p>
                                </div>
                            )
                        ) : (
                            // DISCOVERY VIEW (Businesses, Freelancers, etc.)
                            getFilteredContent().map(item => (
                                <BusinessCard
                                    key={item.id}
                                    item={item}
                                    onConnect={handleConnect}
                                    onChat={() => { }} // Placeholder for chat modal trigger
                                    onVideo={() => { }} // Placeholder for video modal trigger
                                />
                            ))
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* REGISTER MODAL */}
            {isRegisterOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[#131826] border border-white/10 w-full max-w-lg rounded-2xl p-8 shadow-2xl relative">
                        <button onClick={() => setIsRegisterOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X /></button>
                        <h2 className="text-2xl font-bold text-white mb-6">Register Your Business</h2>

                        <form onSubmit={handleRegister} className="space-y-4">
                            <div>
                                <label className="block text-xs uppercase text-gray-500 font-bold mb-1">Business Name</label>
                                <input required className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                    value={registerData.name} onChange={e => setRegisterData({ ...registerData, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-gray-500 font-bold mb-1">Sector</label>
                                <select className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                    value={registerData.sector} onChange={e => setRegisterData({ ...registerData, sector: e.target.value })}>
                                    <option value="">Select Sector...</option>
                                    {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-gray-500 font-bold mb-1">Website (for verification icon)</label>
                                <div className="relative">
                                    <Globe className="absolute left-3 top-3 text-gray-500" size={16} />
                                    <input placeholder="example.com" className="w-full bg-black/20 border border-white/10 rounded-lg pl-10 p-3 text-white focus:border-blue-500 outline-none"
                                        value={registerData.website} onChange={e => setRegisterData({ ...registerData, website: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs uppercase text-gray-500 font-bold mb-1">Bio / Mission</label>
                                <textarea className="w-full bg-black/20 border border-white/10 rounded-lg p-3 text-white focus:border-blue-500 outline-none h-24"
                                    value={registerData.bio} onChange={e => setRegisterData({ ...registerData, bio: e.target.value })} />
                            </div>

                            <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition mt-4">
                                Complete Registration
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}

export default function BusinessmanPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#0a0f1c] text-white flex items-center justify-center">Loading Ecosystem...</div>}>
            <BusinessmanContent />
        </Suspense>
    );
}
