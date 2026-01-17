"use client";

import React, { useState, useEffect, Suspense } from "react";
import { ArrowLeft, Search, Building2, Users, User, Briefcase, Star, MapPin, Globe, Award, Plus, X, CheckCircle, Rocket } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";

// --- MOCK DATA ---
const SKILLS = [
    "Web Development", "App Dev", "SEO", "Digital Marketing",
    "Strategic Marketing", "Leadership", "Finance", "UI/UX Design",
    "AI/ML", "Blockchain", "Branding", "Content Creation"
];

const MOCK_AGENCIES = [
    {
        id: "a1", name: "PixelPerfect Solutions", role: "Agency", rating: 4.8, location: "New York, USA",
        skills: ["Web Development", "UI/UX Design", "SEO"],
        bio: "Full-service digital agency specializing in high-performance web apps and brand identity."
    },
    {
        id: "a2", name: "GrowthHackers Inc", role: "Agency", rating: 4.9, location: "London, UK",
        skills: ["Digital Marketing", "Strategic Marketing", "SEO"],
        bio: "We help startups scale from 0 to 1M users through data-driven marketing strategies."
    },
    {
        id: "a3", name: "NextGen Tech", role: "Agency", rating: 4.7, location: "Bangalore, India",
        skills: ["App Dev", "AI/ML", "Web Development"],
        bio: "Building future-ready mobile applications and AI solutions for enterprises."
    }
];

const MOCK_MENTORS = [
    {
        id: "m1", name: "David Cohen", role: "Mentor", rating: 5.0, location: "San Francisco, USA",
        skills: ["Leadership", "Strategic Marketing", "Finance"],
        bio: "Ex-VP at Google. Angel Investor. helping founders navigate the early-stage chaos."
    },
    {
        id: "m2", name: "Sarah Williams", role: "Mentor", rating: 4.9, location: "Remote",
        skills: ["SEO", "Digital Marketing"],
        bio: "Marketing guru with 15 years of experience. I teach you how to rank #1."
    }
];

const MOCK_FREELANCERS = [
    {
        id: "f1", name: "John Doe", role: "Freelancer", rating: 4.6, location: "Remote",
        skills: ["Web Development", "React", "Node.js"],
        bio: "Full Stack Developer obsessed with clean code and performance."
    },
    {
        id: "f2", name: "Emily Clark", role: "Intern", rating: 4.5, location: "Toronto, Canada",
        skills: ["UI/UX Design", "Figma"],
        bio: "Creative design student looking for internship opportunities in tech startups."
    },
    {
        id: "f3", name: "Michael Chen", role: "Freelancer", rating: 4.8, location: "Singapore",
        skills: ["App Dev", "Flutter"],
        bio: "Top-rated mobile developer on Upwork. Built 20+ apps."
    }
];

const MOCK_CO_FOUNDERS = [
    {
        id: "c1", name: "Jessica Lee", role: "Co-Founder", rating: 0, location: "Berlin, Germany",
        skills: ["Finance", "Leadership", "Strategic Marketing"],
        bio: "MBA graduate looking for a technical co-founder to build a FinTech unicorn."
    },
    {
        id: "c2", name: "Robert Fox", role: "Co-Founder", rating: 0, location: "Austin, USA",
        skills: ["Web Development", "AI/ML"],
        bio: "Tech wizard with a prototype. Seeking a business-minded co-founder."
    }
];

// --- TOAST COMPONENT ---
const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-green-500 text-black font-bold px-6 py-3 rounded-full shadow-xl z-50 flex items-center gap-2">
        <CheckCircle size={20} /> {message}
    </motion.div>
);

// --- CHAT COMPONENT ---
interface Message {
    id: number;
    text: string;
    sender: 'user' | 'other';
    time: string;
}

const ChatModal = ({ user, onClose }: { user: any, onClose: () => void }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const scrollRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        const saved = localStorage.getItem(`chat_history_${user.id}`);
        if (saved) {
            setMessages(JSON.parse(saved));
        } else {
            // Initial greeting if no history
            setMessages([
                { id: 1, text: `Hi, I'm ${user.name}. I saw you're interested in ${user.skills[0] || 'collaboration'}. How can I help?`, sender: 'other', time: new Date().toLocaleTimeString() }
            ]);
        }
    }, [user.id]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const updatedMsgs = [
            ...messages,
            { id: Date.now(), text: newMessage, sender: 'user', time: new Date().toLocaleTimeString() } as Message
        ];

        setMessages(updatedMsgs);
        localStorage.setItem(`chat_history_${user.id}`, JSON.stringify(updatedMsgs));
        setNewMessage("");

        // Simulate reply
        setTimeout(() => {
            const replyMsgs = [
                ...updatedMsgs,
                { id: Date.now() + 1, text: "Thanks for reaching out! Let's connect specifically about this.", sender: 'other', time: new Date().toLocaleTimeString() } as Message
            ];
            setMessages(replyMsgs);
            localStorage.setItem(`chat_history_${user.id}`, JSON.stringify(replyMsgs));
        }, 1500);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#0f0f0f] border border-white/10 w-full max-w-md rounded-2xl flex flex-col h-[600px] shadow-2xl relative overflow-hidden"
            >
                {/* Header */}
                <div className="p-4 border-b border-white/10 bg-zinc-900 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <img src={user.image} alt={user.name} className="w-10 h-10 rounded-full object-cover border border-white/20" />
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black"></span>
                        </div>
                        <div>
                            <h3 className="font-bold text-white">{user.name}</h3>
                            <p className="text-xs text-blue-400">Co-Founder • Online</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition"><X size={20} /></button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20" ref={scrollRef}>
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${msg.sender === 'user'
                                    ? 'bg-indigo-600 text-white rounded-br-none'
                                    : 'bg-zinc-800 text-gray-200 rounded-bl-none'
                                }`}>
                                <p>{msg.text}</p>
                                <span className="text-[10px] opacity-50 mt-1 block text-right">{msg.time}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="p-4 bg-zinc-900 border-t border-white/10 flex gap-2">
                    <input
                        className="flex-1 bg-black/50 border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:border-indigo-500 outline-none"
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button type="submit" className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-700 transition">
                        <Rocket size={18} />
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

function StartupOwnerPageContent() {
    const searchParams = useSearchParams();
    const [activeCategory, setActiveCategory] = useState<"Agency" | "Mentor" | "Freelancer" | "Co-Founder">("Agency");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

    // --- DYNAMIC DATA STATE ---
    const [agencies, setAgencies] = useState(MOCK_AGENCIES);
    const [mentors, setMentors] = useState(MOCK_MENTORS);
    const [freelancers, setFreelancers] = useState(MOCK_FREELANCERS);
    const [coFounders, setCoFounders] = useState([
        {
            id: "c1", name: "Jessica Lee", role: "Co-Founder", rating: 0, location: "Berlin, Germany",
            skills: ["Finance", "Leadership", "Strategic Marketing"],
            achievements: ["Ex-CFO at Fintech Startup", "Raised $2M Seed Round"],
            image: "https://i.pravatar.cc/150?u=c1",
            bio: "MBA graduate looking for a technical co-founder to build a FinTech unicorn."
        },
        {
            id: "c2", name: "Robert Fox", role: "Co-Founder", rating: 0, location: "Austin, USA",
            skills: ["Web Development", "AI/ML", "Python"],
            achievements: ["Built AI model with 98% accuracy", "Hackathon Winner 2024"],
            image: "https://i.pravatar.cc/150?u=c2",
            bio: "Tech wizard with a prototype. Seeking a business-minded co-founder to handle ops."
        }
    ]);

    // --- MODAL STATE ---
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
    const [registerForm, setRegisterForm] = useState({ name: "", location: "", bio: "", skills: "" });
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    // --- CHAT STATE ---
    const [activeChatUser, setActiveChatUser] = useState<any | null>(null);

    // --- INITIALIZATION ---
    useEffect(() => {
        if (typeof window !== "undefined") {
            const savedAgencies = localStorage.getItem("startup_agencies");
            if (savedAgencies) setAgencies(JSON.parse(savedAgencies));

            const savedMentors = localStorage.getItem("startup_mentors");
            if (savedMentors) setMentors(JSON.parse(savedMentors));

            const savedFreelancers = localStorage.getItem("startup_freelancers");
            if (savedFreelancers) setFreelancers(JSON.parse(savedFreelancers));

            const savedCoFounders = localStorage.getItem("startup_co_founders");
            if (savedCoFounders) setCoFounders(JSON.parse(savedCoFounders));
        }
    }, []);

    useEffect(() => {
        const tab = searchParams.get("tab");
        if (tab && ["Agency", "Mentor", "Freelancer", "Co-Founder"].includes(tab)) {
            setActiveCategory(tab as any);
        }

        const action = searchParams.get("action");
        if (action === "register") {
            setIsRegisterModalOpen(true);
        }
    }, [searchParams]);

    // --- FILTER LOGIC ---
    const getActiveData = () => {
        switch (activeCategory) {
            case "Agency": return agencies;
            case "Mentor": return mentors;
            case "Freelancer": return freelancers;
            case "Co-Founder": return coFounders;
            default: return [];
        }
    };

    const toggleSkill = (skill: string) => {
        if (selectedSkills.includes(skill)) {
            setSelectedSkills(selectedSkills.filter(s => s !== skill));
        } else {
            setSelectedSkills([...selectedSkills, skill]);
        }
    };

    const filteredData = getActiveData().filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (item.skills || []).some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesSkills = selectedSkills.length === 0 ||
            (item.skills || []).some(s => selectedSkills.includes(s));

        return matchesSearch && matchesSkills;
    });

    // --- REGISTRATION LOGIC ---
    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const skillsArray = registerForm.skills.split(",").map(s => s.trim()).filter(s => s !== "");
        const newItem = {
            id: Date.now().toString(),
            name: registerForm.name,
            role: activeCategory === "Freelancer" ? "Freelancer" : activeCategory,
            rating: 0,
            location: registerForm.location,
            skills: skillsArray,
            bio: registerForm.bio,
            // Defaults for Co-Founder
            achievements: ["New Member"],
            image: `https://i.pravatar.cc/150?u=${Date.now()}`
        };

        if (activeCategory === "Agency") {
            const updated = [newItem, ...agencies];
            setAgencies(updated);
            localStorage.setItem("startup_agencies", JSON.stringify(updated));
        } else if (activeCategory === "Mentor") {
            const updated = [newItem, ...mentors];
            setMentors(updated);
            localStorage.setItem("startup_mentors", JSON.stringify(updated));
        } else if (activeCategory === "Freelancer") {
            const updated = [newItem, ...freelancers];
            setFreelancers(updated);
            localStorage.setItem("startup_freelancers", JSON.stringify(updated));
        } else if (activeCategory === "Co-Founder") {
            const updated = [newItem, ...coFounders];
            setCoFounders(updated);
            localStorage.setItem("startup_co_founders", JSON.stringify(updated));
        }

        setIsRegisterModalOpen(false);
        setRegisterForm({ name: "", location: "", bio: "", skills: "" });
        setToastMessage(`Successfully Registered as ${activeCategory}! 🚀`);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    return (
        <div className="min-h-screen bg-black text-white pt-24 px-4 sm:px-8 relative">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[20%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[10%] w-[40%] h-[40%] bg-violet-500/10 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-7xl mx-auto relative z-10">

                {/* Header & Back Button */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                        <Link href="/meetup-marketplace" className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition group">
                            <ArrowLeft size={24} className="text-gray-400 group-hover:text-white" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-600">
                                Start-up Ecosystem
                            </h1>
                            <p className="text-gray-400 text-sm">Find the perfect partners for your journey</p>
                        </div>
                    </div>
                </div>

                {/* --- SEARCH & FILTERS --- */}
                <div className="w-full max-w-4xl mx-auto space-y-6 mb-12">
                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={`Search ${activeCategory}s by Name, Skill, or Keywords...`}
                            className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-12 pr-6 text-white outline-none focus:border-indigo-500 focus:bg-white/10 transition shadow-xl"
                        />
                    </div>

                    {/* Skill Chips */}
                    <div className="flex flex-wrap justify-center gap-2">
                        {SKILLS.map(skill => (
                            <button
                                key={skill}
                                onClick={() => toggleSkill(skill)}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${selectedSkills.includes(skill)
                                    ? "bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/25"
                                    : "bg-white/5 border-white/10 text-gray-400 hover:border-white/30 hover:text-white"
                                    }`}
                            >
                                {skill}
                            </button>
                        ))}
                    </div>
                </div>


                {/* --- TABS & REGISTER BUTTON --- */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-4">
                    {/* Tabs */}
                    <div className="flex flex-wrap justify-center gap-2">
                        {[
                            { id: "Agency", icon: Building2 },
                            { id: "Mentor", icon: Award },
                            { id: "Freelancer", label: "Freelancer / Intern", icon: User },
                            { id: "Co-Founder", icon: Users }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveCategory(tab.id as any)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all border ${activeCategory === tab.id
                                    ? "bg-white/10 border-indigo-500 text-white shadow-lg"
                                    : "bg-zinc-900/50 border-white/10 text-gray-400 hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                <tab.icon size={18} />
                                {tab.label || tab.id}
                            </button>
                        ))}
                    </div>

                    {/* Register Button */}
                    <div className="flex gap-3">
                        {activeCategory === "Mentor" && (
                            <Link
                                href="/meetup-marketplace/mentor?tab=startup"
                                className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition flex items-center gap-2 whitespace-nowrap border border-white/10"
                            >
                                <Rocket size={18} /> Visit Mentor Marketplace
                            </Link>

                        )}
                        <button
                            onClick={() => setIsRegisterModalOpen(true)}
                            className="px-6 py-3 bg-neon-purple text-white font-bold rounded-xl hover:bg-purple-600 transition shadow-lg shadow-purple-500/20 flex items-center gap-2 whitespace-nowrap"
                        >
                            <Plus size={18} /> Register as {activeCategory}
                        </button>
                    </div>
                </div>

                {/* --- RESULTS GRID --- */}
                <motion.div
                    layout
                    className={`grid gap-6 ${activeCategory === 'Co-Founder' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}
                >
                    <AnimatePresence mode="popLayout">
                        {filteredData.length > 0 ? filteredData.map(item => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className={`bg-zinc-900 border border-white/10 rounded-2xl p-6 group hover:border-indigo-500/50 transition relative overflow-hidden ${activeCategory === 'Co-Founder' ? 'flex flex-col md:flex-row gap-6' : ''
                                    }`}
                            >
                                {/* CO-FOUNDER SPECIAL LAYOUT */}
                                {activeCategory === 'Co-Founder' ? (
                                    <>
                                        <div className="shrink-0 flex flex-col items-center">
                                            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-indigo-500 to-purple-500">
                                                <img
                                                    src={(item as any).image || `https://i.pravatar.cc/150?u=${item.id}`}
                                                    alt={item.name}
                                                    className="w-full h-full rounded-full object-cover bg-zinc-800"
                                                />
                                            </div>
                                            <div className="mt-3 flex gap-2">
                                                <button
                                                    onClick={() => setActiveChatUser(item)}
                                                    className="p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition"
                                                    title="Chat with me"
                                                >
                                                    <Users size={18} />
                                                </button>
                                                <Link
                                                    href={`/connect/agency/${item.id}?view=client`}
                                                    className="p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition"
                                                    title="View Profile"
                                                >
                                                    <Globe size={18} />
                                                </Link>
                                            </div>
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="text-xl font-bold text-white">{item.name}</h3>
                                                    <div className="flex items-center gap-1 text-sm text-indigo-400 mb-2">
                                                        <Award size={14} /> {(item as any).achievements?.[0] || "Aspiring Founder"}
                                                    </div>
                                                </div>
                                                <span className="text-xs font-mono text-gray-500 border border-white/10 px-2 py-1 rounded">{item.location}</span>
                                            </div>

                                            <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                                                "{item.bio}"
                                            </p>

                                            <div className="space-y-3">
                                                <div>
                                                    <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Top Skills</span>
                                                    <div className="flex flex-wrap gap-2 mt-1">
                                                        {(item.skills || []).slice(0, 4).map(skill => (
                                                            <span key={skill} className="px-2 py-1 bg-white/5 border border-white/10 text-xs text-gray-300 rounded hover:bg-white/10 transition">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>

                                                {(item as any).achievements && (item as any).achievements.length > 1 && (
                                                    <div className="pt-2 border-t border-white/5">
                                                        <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Highlights</span>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            • {(item as any).achievements[1]}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-6 flex gap-3">
                                                <button
                                                    onClick={() => setActiveChatUser(item)}
                                                    className="flex-1 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold rounded-lg text-sm hover:shadow-lg hover:shadow-indigo-500/20 transition flex items-center justify-center gap-2"
                                                >
                                                    <Rocket size={16} /> Chat & Connect
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    // STANDARD LAYOUT FOR OTHERS
                                    <>
                                        <div className="absolute top-0 right-0 bg-white/5 px-3 py-1 rounded-bl-xl border-l border-b border-white/10 text-xs font-mono text-gray-400">
                                            {item.role}
                                        </div>

                                        <div className="flex items-start gap-4 mb-4">
                                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white shadow-lg">
                                                {item.name[0]}
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white leading-tight">{item.name}</h3>
                                                <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                                                    <MapPin size={12} /> {item.location}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {(item.skills || []).map(skill => (
                                                <span key={skill} className="px-2 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-bold rounded">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>

                                        <p className="text-gray-400 text-sm mb-6 line-clamp-3">
                                            "{item.bio}"
                                        </p>

                                        <div className="flex items-center justify-between border-t border-white/10 pt-4">
                                            {item.rating > 0 && (
                                                <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
                                                    <Star size={14} fill="currentColor" /> {item.rating}
                                                </div>
                                            )}
                                            <Link href={`/connect/agency/${item.id}?view=client`} className="px-4 py-2 bg-white/5 hover:bg-indigo-600 text-white text-sm font-bold rounded-lg transition ml-auto">
                                                Connect
                                            </Link>
                                        </div>
                                    </>
                                )}

                                {/* Hover Glow Effect */}
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                            </motion.div>
                        )) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="col-span-full py-20 text-center"
                            >
                                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Search size={32} className="text-gray-500" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-300">No results found</h3>
                                <p className="text-gray-500 mt-2">Try adjusting your search or filters.</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* --- REGISTRATION MODAL --- */}
                <AnimatePresence>
                    {isRegisterModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-[#0f0f0f] border border-white/10 w-full max-w-lg rounded-2xl p-6 relative">
                                <button onClick={() => setIsRegisterModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
                                <h3 className="text-2xl font-bold text-white mb-6">Register as {activeCategory}</h3>
                                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Full Name / Agency Name</label>
                                        <input required className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-indigo-500" value={registerForm.name} onChange={e => setRegisterForm({ ...registerForm, name: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Location</label>
                                        <input required placeholder="e.g. New York, USA or Remote" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-indigo-500" value={registerForm.location} onChange={e => setRegisterForm({ ...registerForm, location: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Skills (Comma Separated)</label>
                                        <input required placeholder="e.g. Web Dev, SEO, Marketing" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-indigo-500" value={registerForm.skills} onChange={e => setRegisterForm({ ...registerForm, skills: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase font-bold mb-1 block">Bio / Description</label>
                                        <textarea required placeholder="Tell us about your expertise..." className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-indigo-500 h-24" value={registerForm.bio} onChange={e => setRegisterForm({ ...registerForm, bio: e.target.value })} />
                                    </div>
                                    <button type="submit" className="w-full py-3 bg-neon-purple text-white font-bold rounded-lg hover:shadow-lg hover:shadow-purple-500/20 transition">
                                        Register Now
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* --- CHAT MODAL --- */}
                <AnimatePresence>
                    {activeChatUser && (
                        <ChatModal user={activeChatUser} onClose={() => setActiveChatUser(null)} />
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

export default function StartupOwnerPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>}>
            <StartupOwnerPageContent />
        </Suspense>
    );
}
