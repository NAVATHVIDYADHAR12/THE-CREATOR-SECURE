"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    Filter,
    MessageSquare,
    Heart,
    Share2,
    Briefcase,
    UserPlus,
    Building2,
    X,
    Send,
    MoreVertical,
    CheckCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

// --- Types ---
interface ExperiencePost {
    id: string;
    author: {
        name: string;
        avatar: string;
        role: string;
        isFollowed: boolean;
    };
    company: string;
    role: string;
    content: string;
    likes: number;
    isLiked?: boolean;
    comments: number;
    commentsList?: { id: string; user: string; text: string }[];
    timestamp: Date;
}

interface Mentor {
    id: string;
    name: string;
    role: string;
    company: string;
    skills: string[];
    isFollowed: boolean;
    avatar: string;
}

interface ChatMessage {
    id: string;
    sender: "me" | "other";
    text: string;
    time: string;
}

// --- Mock Data ---
const MOCK_POSTS: ExperiencePost[] = [
    {
        id: "1",
        author: { name: "Riya Singh", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Riya", role: "SDE Intern", isFollowed: false },
        company: "Google",
        role: "Software Engineering Intern",
        content: "Just wrapped up my summer internship at Google! working on the Cloud team was an incredible experience. The scale of infrastructure is mind-blowing. Happy to answer any questions about the interview process! 🚀 #google #internship #swe",
        likes: 124,
        comments: 45,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2) // 2 hours ago
    },
    {
        id: "2",
        author: { name: "Arjun Mehta", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun", role: "Research Intern", isFollowed: true },
        company: "DRDO",
        role: "Research Scientist Intern",
        content: "My time at DRDO was focused on autonomous drone navigation systems. Great learning curve in embedded systems and real-time operating systems. 🇮🇳 #drdo #research #defense",
        likes: 89,
        isLiked: true,
        comments: 12,
        commentsList: [],
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24)
    },
    {
        id: "3",
        author: { name: "Sarah Khan", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah", role: "Financial Analyst", isFollowed: false },
        company: "Goldman Sachs",
        role: "Summer Analyst",
        content: "Goldman Sachs was intense but rewarding. The fast-paced environment really pushes you. Key takeaway: Networking is as important as your technical skills. 💼 #goldmansachs #finance",
        likes: 210,
        isLiked: false,
        comments: 67,
        commentsList: [],
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48)
    },
    {
        id: "4",
        author: { name: "David Chen", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David", role: "SDE Intern", isFollowed: false },
        company: "Microsoft",
        role: "Explore Intern",
        content: "Microsoft's culture is amazing. I worked on the Azure team implementing new monitoring features. The mentorship was top-notch. ☁️ #microsoft #azure",
        likes: 156,
        isLiked: false,
        comments: 32,
        commentsList: [],
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5)
    }
];

const MOCK_MENTORS: Mentor[] = [
    { id: "m1", name: "Ankit Verma", role: "Senior SDE", company: "Amazon", skills: ["Java", "AWS", "System Design"], isFollowed: false, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ankit" },
    { id: "m2", name: "Priya Das", role: "Data Scientist", company: "Netflix", skills: ["Python", "ML", "Big Data"], isFollowed: true, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya" },
    { id: "m3", name: "Rahul Gupta", role: "Product Manager", company: "Bain & Company", skills: ["Strategy", "Consulting", "Analytics"], isFollowed: false, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul" },
    { id: "m4", name: "Sneha Reddy", role: "Quant Researcher", company: "JP Morgan", skills: ["C++", "Math", "Finance"], isFollowed: false, avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha" },
];

export default function InternshipConnect() {
    const [viewMode, setViewMode] = useState<"experience" | "mentors" | "network">("experience");
    const [searchQuery, setSearchQuery] = useState("");

    // State for Posts & Mentors (to allow mutation like follow/unfollow)
    // State for Posts & Mentors (to allow mutation like follow/unfollow)
    const [posts, setPosts] = useState<ExperiencePost[]>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("internship_connect_posts");
            if (saved) return JSON.parse(saved);
        }
        return MOCK_POSTS;
    });
    const [mentors, setMentors] = useState<Mentor[]>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("internship_connect_mentors");
            if (saved) return JSON.parse(saved);
        }
        return MOCK_MENTORS;
    });

    // Persistence Effects
    React.useEffect(() => {
        localStorage.setItem("internship_connect_posts", JSON.stringify(posts));
    }, [posts]);

    React.useEffect(() => {
        localStorage.setItem("internship_connect_mentors", JSON.stringify(mentors));
    }, [mentors]);

    // Modals State
    const [isAddPostModalOpen, setIsAddPostModalOpen] = useState(false);
    const [isAddMentorModalOpen, setIsAddMentorModalOpen] = useState(false);
    const [newPost, setNewPost] = useState({ company: "", role: "", content: "" });
    const [newMentor, setNewMentor] = useState({ name: "", role: "", company: "", skills: "" });

    // Chat State
    const [activeChat, setActiveChat] = useState<{ name: string; avatar: string } | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const chatScrollRef = React.useRef<HTMLDivElement>(null);

    // --- New State for History & Connections ---
    const [savedChats, setSavedChats] = useState<{ id: string; name: string; avatar: string; title: string; lastMessage: string }[]>([
        { id: "c1", name: "Ankit Verma", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ankit", title: "Amazon Referral", lastMessage: "Sure, send me your resume." }
    ]);

    const handleUpdateTitle = (id: string, newTitle: string) => {
        setSavedChats(prev => prev.map(c => c.id === id ? { ...c, title: newTitle } : c));
    };

    const handleDeleteChat = (id: string) => {
        setSavedChats(prev => prev.filter(c => c.id !== id));
    };

    // --- Derived State for "My Network" ---
    // Helper to get all unique followed users
    const getMyConnections = () => {
        const followedAuthors = posts.filter(p => p.author.isFollowed).map(p => ({
            id: p.author.name,
            name: p.author.name,
            avatar: p.author.avatar,
            role: p.author.role,
            type: "Peer"
        }));
        const followedM = mentors.filter(m => m.isFollowed).map(m => ({
            id: m.id,
            name: m.name,
            avatar: m.avatar,
            role: m.role,
            type: "Mentor"
        }));

        const unique = new Map();
        [...followedAuthors, ...followedM].forEach(u => unique.set(u.name, u));
        return Array.from(unique.values());
    };

    const myConnections = getMyConnections();

    // Filter Logic
    const filteredPosts = posts.filter(post =>
        post.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredMentors = mentors.filter(mentor =>
        mentor.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mentor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mentor.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Handlers
    const toggleFollowAuthor = (postId: string) => {
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, author: { ...p.author, isFollowed: !p.author.isFollowed } } : p));
    };

    const toggleFollowMentor = (mentorId: string) => {
        setMentors(prev => prev.map(m => m.id === mentorId ? { ...m, isFollowed: !m.isFollowed } : m));
    };

    const handleLike = (postId: string) => {
        setPosts(prev => prev.map(p => {
            if (p.id === postId) {
                return {
                    ...p,
                    isLiked: !p.isLiked,
                    likes: p.isLiked ? p.likes - 1 : p.likes + 1
                };
            }
            return p;
        }));
    };

    const handleAddComment = (postId: string, text: string) => {
        if (!text.trim()) return;
        setPosts(prev => prev.map(p => {
            if (p.id === postId) {
                return {
                    ...p,
                    comments: p.comments + 1,
                    commentsList: [...(p.commentsList || []), { id: Date.now().toString(), user: "You", text }]
                };
            }
            return p;
        }));
    };

    const handleAddPostSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const post: ExperiencePost = {
            id: Date.now().toString(),
            author: { name: "You", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=You", role: "Student", isFollowed: false },
            company: newPost.company,
            role: newPost.role,
            content: newPost.content,
            likes: 0,
            isLiked: false,
            comments: 0,
            commentsList: [],
            timestamp: new Date()
        };
        setPosts([post, ...posts]);
        setIsAddPostModalOpen(false);
        setNewPost({ company: "", role: "", content: "" });
    };

    const handleAddMentorSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const mentor: Mentor = {
            id: Date.now().toString(),
            name: newMentor.name,
            role: newMentor.role,
            company: newMentor.company,
            skills: newMentor.skills.split(',').map(s => s.trim()),
            isFollowed: false,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newMentor.name}`
        };
        setMentors([mentor, ...mentors]);
        setIsAddMentorModalOpen(false);
        setNewMentor({ name: "", role: "", company: "", skills: "" });
    };

    const handleChatOpen = (name: string, avatar: string) => {
        setActiveChat({ name, avatar });
        setChatMessages([{ id: "1", sender: "other", text: `Hey! I noticed you are interested in ${viewMode === 'experience' ? 'internships' : 'mentorship'}. How can I help?`, time: "Now" }]);
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;
        setChatMessages(prev => [...prev, { id: Date.now().toString(), sender: "me", text: newMessage, time: "Now" }]);
        setNewMessage("");
        setTimeout(() => {
            setChatMessages(prev => [...prev, { id: Date.now().toString(), sender: "other", text: "Thanks for reaching out! Let's connect.", time: "Now" }]);
        }, 1500);
    };

    // Auto-scroll chat
    React.useEffect(() => {
        if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
    }, [chatMessages]);

    return (
        <div className="min-h-screen text-white">
            {/* Header / Mode Selection */}
            <div className="flex flex-col items-center mb-8">
                <Briefcase className="w-12 h-12 text-neon-cyan mb-4" />
                <h2 className="text-3xl font-bold mb-6">Internship & Job Connect</h2>

                <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
                    <button
                        onClick={() => setViewMode("experience")}
                        className={`px-6 py-2 rounded-full font-bold transition-all ${viewMode === "experience" ? "bg-neon-cyan text-black" : "text-gray-400 hover:text-white"}`}
                    >
                        Share Experience
                    </button>
                    <button
                        onClick={() => setViewMode("mentors")}
                        className={`px-6 py-2 rounded-full font-bold transition-all ${viewMode === "mentors" ? "bg-neon-purple text-white" : "text-gray-400 hover:text-white"}`}
                    >
                        Find Mentors
                    </button>
                    <button
                        onClick={() => setViewMode("network")}
                        className={`px-6 py-2 rounded-full font-bold transition-all ${viewMode === "network" ? "bg-green-500 text-black" : "text-gray-400 hover:text-white"}`}
                    >
                        My Network
                    </button>
                </div>

                {/* Dynamic Add Buttons */}
                <div className="mt-6 flex justify-center">
                    {viewMode === "experience" && (
                        <button
                            onClick={() => setIsAddPostModalOpen(true)}
                            className="flex items-center gap-2 bg-gradient-to-r from-neon-cyan to-blue-500 text-black px-6 py-2 rounded-full font-bold hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all"
                        >
                            <Briefcase size={18} /> Share Your Story
                        </button>
                    )}
                    {viewMode === "mentors" && (
                        <button
                            onClick={() => setIsAddMentorModalOpen(true)}
                            className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-neon-purple text-white px-6 py-2 rounded-full font-bold hover:shadow-[0_0_15px_rgba(168,85,247,0.5)] transition-all"
                        >
                            <UserPlus size={18} /> Join as Mentor
                        </button>
                    )}
                </div>
            </div>

            {/* Search Bar */}
            {viewMode !== "network" && (
                <div className="max-w-xl mx-auto mb-8 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                    <input
                        type="text"
                        placeholder={viewMode === "experience" ? "Search internships (e.g. Google, DRDO)..." : "Search mentors by company/role..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan transition-colors"
                    />
                </div>
            )}

            {/* Content Area */}
            <div className="max-w-2xl mx-auto space-y-6">

                {/* --- EXPERIENCE FEED --- */}
                {viewMode === "experience" && (
                    <AnimatePresence mode="popLayout">
                        {filteredPosts.map(post => (
                            <motion.div
                                key={post.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-[#0f0f0f] border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex gap-3">
                                        <img src={post.author.avatar} alt={post.author.name} className="w-12 h-12 rounded-full border border-white/10" />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-white">{post.author.name}</h3>
                                                {post.author.isFollowed && <span className="bg-white/10 text-[10px] px-1.5 py-0.5 rounded text-gray-400">Following</span>}
                                            </div>
                                            <p className="text-gray-500 text-sm">@{post.author.role} • {formatDistanceToNow(post.timestamp)} ago</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => toggleFollowAuthor(post.id)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${post.author.isFollowed ? "bg-white/10 text-white" : "bg-neon-cyan text-black"}`}
                                    >
                                        {post.author.isFollowed ? "Unfollow" : "Follow"}
                                    </button>
                                </div>

                                <p className="text-gray-200 mb-4 whitespace-pre-line leading-relaxed">
                                    {post.content}
                                </p>

                                {post.company && (
                                    <div className="mb-4">
                                        <span className="text-neon-cyan text-sm font-medium">#{post.company.replace(/\s/g, '')}</span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between pt-4 border-t border-white/5 text-gray-500 text-sm">
                                    <div className="flex gap-4">
                                        <button
                                            onClick={() => handleLike(post.id)}
                                            className={`flex items-center gap-2 transition-colors ${post.isLiked ? "text-red-500" : "hover:text-red-400"}`}
                                        >
                                            <Heart size={18} fill={post.isLiked ? "currentColor" : "none"} /> {post.likes}
                                        </button>
                                        <button className="flex items-center gap-2 hover:text-blue-400 transition-colors">
                                            <MessageSquare size={18} /> {post.comments}
                                        </button>
                                        <button className="flex items-center gap-2 hover:text-green-400 transition-colors">
                                            <Share2 size={18} /> Share
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => handleChatOpen(post.author.name, post.author.avatar)}
                                        className="text-neon-cyan hover:underline hover:text-cyan-300"
                                    >
                                        Chat with Author
                                    </button>
                                </div>

                                {/* Comments Section */}
                                <div className="mt-4 pt-4 border-t border-white/5">
                                    {post.commentsList && post.commentsList.length > 0 && (
                                        <div className="space-y-2 mb-3">
                                            {post.commentsList.map(comment => (
                                                <div key={comment.id} className="text-sm">
                                                    <span className="font-bold text-gray-300">{comment.user}: </span>
                                                    <span className="text-gray-400">{comment.text}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Write a comment..."
                                            className="flex-1 bg-white/5 rounded-full px-4 py-2 text-xs text-white border border-transparent focus:border-neon-cyan outline-none"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    handleAddComment(post.id, e.currentTarget.value);
                                                    e.currentTarget.value = "";
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}

                {/* --- MENTORS LIST --- */}
                {viewMode === "mentors" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredMentors.map(mentor => (
                            <motion.div
                                key={mentor.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-[#0f0f0f] border border-white/10 rounded-xl p-5 hover:border-neon-purple/50 transition-colors"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <img src={mentor.avatar} alt={mentor.name} className="w-14 h-14 rounded-full" />
                                    <div>
                                        <h3 className="font-bold text-white text-lg">{mentor.name}</h3>
                                        <p className="text-neon-purple text-xs font-medium">{mentor.role}</p>
                                        <p className="text-gray-500 text-xs">{mentor.company}</p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {mentor.skills.map(skill => (
                                        <span key={skill} className="bg-white/5 text-gray-400 text-[10px] px-2 py-1 rounded">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => toggleFollowMentor(mentor.id)}
                                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors ${mentor.isFollowed ? "bg-white/10 text-white" : "bg-neon-purple text-white hover:bg-neon-purple/80"}`}
                                    >
                                        {mentor.isFollowed ? "Unfollow" : "Connect"}
                                    </button>
                                    <button
                                        onClick={() => handleChatOpen(mentor.name, mentor.avatar)}
                                        className="flex-1 py-2 bg-white/5 border border-white/10 text-white rounded-lg text-sm font-bold hover:bg-white/10 transition-colors"
                                    >
                                        Chat
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* --- NETWORK & CHAT HISTORY --- */}
                {viewMode === "network" && (
                    <div className="space-y-8">
                        {/* Section 1: Chat History */}
                        <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6">
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <MessageSquare className="text-neon-cyan" size={20} /> Saved Chats
                            </h3>
                            {savedChats.length === 0 ? (
                                <p className="text-gray-500 text-sm">No active chats yet.</p>
                            ) : (
                                <div className="space-y-4">
                                    {savedChats.map(chat => (
                                        <div key={chat.id} className="bg-white/5 rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center group">
                                            <div className="flex items-center gap-3">
                                                <img src={chat.avatar} alt={chat.name} className="w-12 h-12 rounded-full" />
                                                <div>
                                                    <h4 className="font-bold text-white">{chat.name}</h4>
                                                    <input
                                                        type="text"
                                                        value={chat.title}
                                                        onChange={(e) => handleUpdateTitle(chat.id, e.target.value)}
                                                        className="bg-transparent text-xs text-neon-cyan border-b border-transparent focus:border-neon-cyan outline-none w-40 placeholder-gray-600"
                                                        placeholder="Add a title..."
                                                    />
                                                    <p className="text-gray-400 text-sm mt-1 truncate max-w-[200px]">{chat.lastMessage}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleChatOpen(chat.name, chat.avatar)}
                                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition-colors"
                                                >
                                                    Open Chat
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteChat(chat.id)}
                                                    className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Section 2: Following / Connections */}
                        <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-6">
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <UserPlus className="text-green-500" size={20} /> Following ({myConnections.length})
                            </h3>
                            {myConnections.length === 0 ? (
                                <p className="text-gray-500 text-sm">You haven't followed anyone yet.</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {myConnections.map((user: any) => (
                                        <div key={user.name} className="bg-white/5 rounded-xl p-4 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                                                <div>
                                                    <h4 className="font-bold text-white text-sm">{user.name}</h4>
                                                    <p className="text-xs text-gray-400">{user.role}</p>
                                                    <span className="text-[10px] bg-white/10 px-1 rounded text-gray-500">{user.type}</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const mentor = mentors.find(m => m.name === user.name);
                                                    if (mentor) toggleFollowMentor(mentor.id);

                                                    const post = posts.find(p => p.author.name === user.name);
                                                    if (post) toggleFollowAuthor(post.id);
                                                }}
                                                className="text-xs text-red-400 hover:text-red-300 font-bold border border-red-500/30 px-3 py-1 rounded-full hover:bg-red-500/10 transition-colors"
                                            >
                                                Unfollow
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* --- MODALS --- */}

            {/* Add Post Modal */}
            <AnimatePresence>
                {isAddPostModalOpen && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-[#0f0f0f] border border-white/10 rounded-2xl w-full max-w-lg p-6 relative"
                        >
                            <button onClick={() => setIsAddPostModalOpen(false)} className="absolute right-4 top-4 text-gray-400 hover:text-white"><X size={20} /></button>
                            <h3 className="text-2xl font-bold text-white mb-6">Share Your Experience</h3>
                            <form onSubmit={handleAddPostSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Company / Organization</label>
                                    <input required type="text" value={newPost.company} onChange={(e) => setNewPost({ ...newPost, company: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" placeholder="e.g. Google, DRDO" />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Role / Position</label>
                                    <input required type="text" value={newPost.role} onChange={(e) => setNewPost({ ...newPost, role: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" placeholder="e.g. SDE Intern" />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Experience Details</label>
                                    <textarea required value={newPost.content} onChange={(e) => setNewPost({ ...newPost, content: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none h-32 resize-none" placeholder="Share your journey, tips, and what you learned..." />
                                </div>
                                <button type="submit" className="w-full bg-gradient-to-r from-neon-cyan to-blue-500 text-black font-bold py-3 rounded-xl hover:opacity-90 transition">Publish Experience</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Add Mentor Modal */}
            <AnimatePresence>
                {isAddMentorModalOpen && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-[#0f0f0f] border border-white/10 rounded-2xl w-full max-w-lg p-6 relative"
                        >
                            <button onClick={() => setIsAddMentorModalOpen(false)} className="absolute right-4 top-4 text-gray-400 hover:text-white"><X size={20} /></button>
                            <h3 className="text-2xl font-bold text-white mb-6">Join as Mentor</h3>
                            <form onSubmit={handleAddMentorSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Your Name</label>
                                    <input required type="text" value={newMentor.name} onChange={(e) => setNewMentor({ ...newMentor, name: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-purple outline-none" placeholder="Full Name" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Role</label>
                                        <input required type="text" value={newMentor.role} onChange={(e) => setNewMentor({ ...newMentor, role: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-purple outline-none" placeholder="e.g. Senior SDE" />
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 text-sm mb-1">Company</label>
                                        <input required type="text" value={newMentor.company} onChange={(e) => setNewMentor({ ...newMentor, company: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-purple outline-none" placeholder="e.g. Amazon" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm mb-1">Skills (comma separated)</label>
                                    <input required type="text" value={newMentor.skills} onChange={(e) => setNewMentor({ ...newMentor, skills: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-purple outline-none" placeholder="Java, System Design, Career Guidance" />
                                </div>
                                <button type="submit" className="w-full bg-gradient-to-r from-purple-500 to-neon-purple text-white font-bold py-3 rounded-xl hover:opacity-90 transition">Create Mentor Profile</button>
                            </form>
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
                        className="fixed bottom-0 right-4 md:right-10 w-full md:w-96 bg-[#0f0f0f] border border-white/10 rounded-t-2xl shadow-2xl z-50 flex flex-col max-h-[500px] h-[70vh]"
                    >
                        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-zinc-900 rounded-t-2xl">
                            <div className="flex items-center gap-3">
                                <img src={activeChat.avatar} alt="Avatar" className="w-8 h-8 rounded-full" />
                                <h4 className="font-bold text-white text-sm">{activeChat.name}</h4>
                            </div>
                            <button onClick={() => setActiveChat(null)}><X size={18} className="text-gray-400 hover:text-white" /></button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50" ref={chatScrollRef}>
                            {chatMessages.map(msg => (
                                <div key={msg.id} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${msg.sender === "me" ? "bg-neon-cyan text-black" : "bg-white/10 text-gray-200"}`}>
                                        <p>{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-zinc-900 flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 bg-black border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:border-neon-cyan outline-none"
                            />
                            <button type="submit" className="p-2 bg-neon-cyan text-black rounded-full hover:scale-105 transition-transform">
                                <Send size={16} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}
