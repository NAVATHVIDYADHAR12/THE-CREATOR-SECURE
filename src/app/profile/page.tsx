"use client";

import React, { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import AIBot from "@/components/AIBot";
import { User, Award, MessageSquare, Users, Settings, Grid, FileText, Sparkles, MapPin, Mail, BookOpen, GraduationCap, Trophy, BarChart2, X, Plus, Heart, Share2, MoreHorizontal, Shield, Medal, CreditCard, Github, Linkedin, Upload, Calendar, UserPlus, Send, MoreVertical, Star } from "lucide-react";
import { signIn, signOut, useSession } from "next-auth/react";
import { Badge, Certificate } from "@/lib/types"; // Import Certificate type
import { motion, AnimatePresence } from "framer-motion";
import { GithubService } from "@/lib/github";




export default function ProfilePage() {
    const [activeTab, setActiveTab] = useState<"certificates" | "feedbacks" | "teams" | "badges" | "network">("certificates");
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [aiSummary, setAiSummary] = useState("");
    const [isRankModalOpen, setIsRankModalOpen] = useState(false);
    const [rankFilter, setRankFilter] = useState<"Top 3" | "Top 5" | "Top 10" | "Top 15">("Top 10");
    const [isAddCertModalOpen, setIsAddCertModalOpen] = useState(false);
    const [uploading, setUploading] = useState(false);

    // newCert is now just for title override if needed, or we rely on backend response
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const user = {
        name: "Rajeshwari Vanjari",
        handle: "@rajeshwari_v",
        email: "rajeshwari.v@example.com",
        role: "Full Stack Developer",
        bio: "Building the future of EdTech 🚀 | React & Next.js Enthusiast | AI Explorer",
        college: "IIT Hyderabad",
        degree: "B.Tech",
        stream: "Computer Science",
        year: "3rd Year",
        location: "Hyderabad, India",
        stats: {
            projects: 12,
            teammates: 45,
            rating: 4.9,
            rank: 4
        },
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200"
    };

    const [certificates, setCertificates] = useState<Certificate[]>([
        {
            id: "cert_1",
            title: "Advanced React Patterns",
            issuer: "Frontend Masters",
            date: "2024-01-15",
            likes: 24,
            comments: 5,
            description: "Mastered compound components and state reducers.",
            isLiked: false,
            commentsList: []
        },
        {
            id: "cert_2",
            title: "AI Engineering Fundamentals",
            issuer: "DeepLearning.AI",
            date: "2023-11-20",
            likes: 45,
            comments: 12,
            description: "Introduction to LLMs and prompt engineering.",
            isLiked: false,
            commentsList: []
        },
        {
            id: "cert_3",
            title: "Next.js App Router",
            issuer: "Vercel",
            date: "2023-12-10",
            likes: 32,
            comments: 8,
            description: "Built full-stack apps with server components.",
            isLiked: false,
            commentsList: []
        }
    ]);

    // Badges State
    const [badges, setBadges] = useState([
        { id: "1", name: "Bug Hunter", date: "2024", imageUrl: "https://cdn-icons-png.flaticon.com/512/566/566985.png", description: "Found 10+ critical bugs" },
        { id: "2", name: "Code Ninja", date: "2023", imageUrl: "https://cdn-icons-png.flaticon.com/512/1006/1006560.png", description: "Top contributor in GitHub" },
        { id: "3", name: "Team Player", date: "2023", imageUrl: "https://cdn-icons-png.flaticon.com/512/3135/3135768.png", description: "Most supportive peer" }
    ]);
    const [isAddBadgeModalOpen, setIsAddBadgeModalOpen] = useState(false);
    const [newBadgeName, setNewBadgeName] = useState("");
    const [badgeFile, setBadgeFile] = useState<File | null>(null);

    const handleAddBadge = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newBadgeName || !badgeFile) return;

        const newBadge = {
            id: Date.now().toString(),
            name: newBadgeName,
            date: new Date().getFullYear().toString(),
            imageUrl: URL.createObjectURL(badgeFile), // Mock upload
            description: "Newly earned badge"
        };
        setBadges([newBadge, ...badges]);
        setIsAddBadgeModalOpen(false);
        setNewBadgeName("");
        setBadgeFile(null);
    };

    // Network State
    const [network, setNetwork] = useState([
        { id: "s1", name: "Aravind Gupta", role: "System Architect", college: "IIT Bombay", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aravind", isRestricted: false },
        { id: "s2", name: "Priya Sharma", role: "AI Researcher", college: "IIT Delhi", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya", isRestricted: false },
        { id: "s5", name: "Vikram Singh", role: "Cyber Security", college: "BITS Pilani", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram", isRestricted: true }
    ]);

    const handleUnfollow = (id: string) => {
        setNetwork(prev => prev.filter(user => user.id !== id));
    };

    const handleToggleRestrict = (id: string) => {
        setNetwork(prev => prev.map(user => user.id === id ? { ...user, isRestricted: !user.isRestricted } : user));
    };

    // My Team State
    const [myTeam, setMyTeam] = useState<any[]>([]);

    useEffect(() => {
        const storedTeam = localStorage.getItem('myTeam');
        if (storedTeam) {
            try {
                setMyTeam(JSON.parse(storedTeam));
            } catch (e) { console.error("Failed to parse team data", e); }
        }
    }, []);

    const handleRemoveTeamMember = (name: string) => {
        const updatedTeam = myTeam.filter(p => p.name !== name);
        setMyTeam(updatedTeam);
        localStorage.setItem('myTeam', JSON.stringify(updatedTeam));
    };

    // Chat State for Network Tab
    const [activeChat, setActiveChat] = useState<{ id: string; name: string; avatar: string } | null>(null);
    const [chatMessages, setChatMessages] = useState<{ id: string; sender: "me" | "senior"; text: string; time: string }[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const chatScrollRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (activeChat) {
            setChatMessages([
                { id: "1", sender: "senior", text: `Hello! Good to see you here. How can I help?`, time: "10:00 AM" }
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

        const msg = {
            id: Date.now().toString(),
            sender: "me" as const,
            text: newMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setChatMessages(prev => [...prev, msg]);
        setNewMessage("");

        setTimeout(() => {
            setChatMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                sender: "senior",
                text: "I'm currently a bit busy, but I'll get back to you soon!",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }, 2000);
    };

    // Fetch user certificates on load (in a real app, this would be server component data or separate fetch)
    // For now, we will just start with static data and push new ones to state.

    const feedbacks = [
        {
            name: "Sarah Chen",
            role: "Teammate @ HackNova",
            rating: 5,
            comment: "Amazing teammate! Very skilled at frontend and always ready to help. We crushed the UI design thanks to her.",
            type: "Project"
        },
        {
            name: "Alex Morgan",
            role: "Project Lead",
            rating: 5,
            comment: "Exceptional performance in the Smart City Hackathon. Rajeshwari's backend architecture was the backbone of our success. Highly recommended!",
            type: "Project"
        },
        {
            name: "David Kumar",
            role: "Peer @ TechSummit",
            rating: 5,
            comment: "Connected during the networking event. Great insights on AI ethics! It was a pleasure discussing future tech trends with you.",
            type: "Network"
        },
        {
            name: "Emily Watson",
            role: "Hackathon Partner",
            rating: 5,
            comment: "Became great friends after the 24-hour coding sprint. Super supportive, fun to work with, and a great problem solver!",
            type: "Network"
        },
        {
            name: "Prof. Alan Grant",
            role: "Mentor",
            rating: 5,
            comment: "One of the most dedicated students I've mentored. Her project on EdTech innovation shows real promise.",
            type: "Project"
        }
    ];

    // Social Actions Handlers
    const handleLike = (index: number) => {
        const updatedCerts = [...certificates];
        const cert = updatedCerts[index];
        if (cert.isLiked) {
            cert.likes = (cert.likes || 0) - 1;
            cert.isLiked = false;
        } else {
            cert.likes = (cert.likes || 0) + 1;
            cert.isLiked = true;
        }
        setCertificates(updatedCerts);
    };

    const handleShare = (title: string) => {
        navigator.clipboard.writeText(`Check out my new certificate: ${title}!`);
        alert("Link copied to clipboard!");
    };

    const [commentInputs, setCommentInputs] = useState<{ [key: number]: string }>({});
    const [openComments, setOpenComments] = useState<{ [key: number]: boolean }>({});

    const toggleComments = (index: number) => {
        setOpenComments(prev => ({ ...prev, [index]: !prev[index] }));
    };

    const handleCommentChange = (index: number, text: string) => {
        setCommentInputs(prev => ({ ...prev, [index]: text }));
    };

    const handleAddComment = (index: number) => {
        const text = commentInputs[index];
        if (!text) return;

        const updatedCerts = [...certificates];
        const cert = updatedCerts[index];

        if (!cert.commentsList) cert.commentsList = [];

        cert.commentsList.push({
            user: "You",
            text: text,
            date: "Just now"
        });
        cert.comments = (cert.comments || 0) + 1;

        setCertificates(updatedCerts);
        setCommentInputs(prev => ({ ...prev, [index]: "" }));
    };

    // Dynamic Histogram Data
    const activityData = useMemo(() => {
        const data: Record<string, { year: string, events: number, winnings: number, projects: number }> = {};

        // Initialize with recent years
        const currentYear = new Date().getFullYear();
        for (let i = 2; i >= 0; i--) {
            const y = (currentYear - i).toString();
            data[y] = { year: y, events: 0, winnings: 0, projects: 0 };
        }

        // Process certificates
        certificates.forEach(cert => {
            // Try to extract year from date string (e.g. "Dec 2024")
            const yearMatch = cert.date.match(/\d{4}/);
            const year = yearMatch ? yearMatch[0] : currentYear.toString();

            if (!data[year]) {
                data[year] = { year, events: 0, winnings: 0, projects: 0 };
            }

            // Logic: Each certificate counts as an event or winning
            // For simplicity, let's assume specific issuers or titles mean "winning"
            if (cert.title.toLowerCase().includes("winner") || cert.title.toLowerCase().includes("award")) {
                data[year].winnings += 1;
            }
            data[year].events += 1; // Assuming every cert came from an event/course
        });

        // Add some base stats from the `user` object assumption mixed in?
        // Or strictly use certificates. Let's keep the user object stats separate but histogram is now dynamic.
        // We can create a sorted array from the map
        return Object.values(data).sort((a, b) => parseInt(a.year) - parseInt(b.year));
    }, [certificates]);

    const leaderboard = [
        { rank: 1, name: "Arjun Reddy", score: 980, college: "IIT Bombay" },
        { rank: 2, name: "Sarah Chen", score: 950, college: "MIT" },
        { rank: 3, name: "David Kim", score: 920, college: "Stanford" },
        { rank: 4, name: "Rajeshwari Vanjari", score: 905, college: "IIT Hyderabad" }, // Current User
        { rank: 5, name: "Priya Patel", score: 890, college: "IIIT Hyderabad" },
        { rank: 6, name: "James Wilson", score: 870, college: "Georgia Tech" },
        { rank: 7, name: "Emma Watson", score: 850, college: "Parsons" },
        { rank: 8, name: "Rahul Sharma", score: 830, college: "BITS Pilani" },
        { rank: 9, name: "Sophia Lee", score: 810, college: "USC" },
        { rank: 10, name: "Michael Brown", score: 790, college: "Harvard" },
        { rank: 11, name: "Lisa Wong", score: 770, college: "NUS" },
        { rank: 12, name: "Omar Farooq", score: 750, college: "LUMS" },
        { rank: 13, name: "Anita Das", score: 730, college: "NIT Trichy" },
        { rank: 14, name: "John Doe", score: 710, college: "Oxford" },
        { rank: 15, name: "Jane Smith", score: 690, college: "Cambridge" },
    ];

    const filteredLeaderboard = useMemo(() => {
        const limit = parseInt(rankFilter.split(" ")[1]);
        return leaderboard.slice(0, limit);
    }, [rankFilter]);

    const [description, setDescription] = useState("");
    const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
    // Extra state for metadata overrides
    const [metaTitle, setMetaTitle] = useState("");
    const [metaIssuer, setMetaIssuer] = useState("");
    const [metaDate, setMetaDate] = useState("");

    // Resume Writer State
    const [resumeStep, setResumeStep] = useState<"input" | "generating" | "refining" | "done">("input");
    const [resumeData, setResumeData] = useState({ template: "Harvard Style", company: "Google", role: "Full Stack Developer" });


    // Professional Writer State
    const [writerType, setWriterType] = useState<"email" | "letter">("email");
    const [writerStatus, setWriterStatus] = useState<"idle" | "generating" | "done">("idle");
    const [writerData, setWriterData] = useState({ context: "", recipient: "" });
    const [generatedText, setGeneratedText] = useState("");

    const handleAddCertificate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) return;

        setUploading(true);
        const formData = new FormData();
        formData.append("file", selectedFile);
        if (metaTitle) formData.append("title", metaTitle);
        if (metaIssuer) formData.append("issuer", metaIssuer);
        if (metaDate) formData.append("date", metaDate);
        formData.append("description", description);

        try {
            const res = await fetch("/api/certificates/upload", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();

            if (data.success) {
                // Use local blob for immediate preview since backend is mock
                const previewUrl = selectedFile ? URL.createObjectURL(selectedFile) : "";
                const certWithPreview = {
                    ...data.certificate,
                    fileUrl: previewUrl,
                    likes: 0,
                    comments: 0
                };

                setCertificates([certWithPreview, ...certificates]);
                setIsAddCertModalOpen(false);
                setSelectedFile(null);
                setDescription("");
                setMetaTitle("");
                setMetaIssuer("");
                setMetaDate("");
            } else {
                alert("Upload failed: " + data.error);
            }
        } catch (error) {
            console.error("Error uploading certificate:", error);
            alert("An error occurred while uploading.");
        } finally {
            setUploading(false);
        }
    };

    const generateDescription = async () => {
        if (!metaTitle || !metaIssuer) {
            alert("Please provide at least a Title and Issuer to generate a description.");
            return;
        }
        setIsGeneratingDesc(true);
        try {
            const res = await fetch("/api/ai/generate-description", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: metaTitle, issuer: metaIssuer, date: metaDate || "recently" })
            });
            const data = await res.json();
            if (data.description) {
                setDescription(data.description);
            } else {
                alert("Failed to generate description");
            }
        } catch (error) {
            console.error(error);
            alert("Error generating description");
        } finally {
            setIsGeneratingDesc(false);
        }
    };

    const handleSummarize = () => {
        setIsSummarizing(true);
        setTimeout(() => {
            setAiSummary("🚀 **Performance Analysis**: Rajeshwari has demonstrated exceptional consistency over the last 3 years. \n\n• **Participation**: 40+ Events (High Engagement)\n• **Success Rate**: 32% Win Rate (Top 5% of peer group)\n• **Project Velocity**: 26 Projects shipped.\n\nThe trajectory indicates a strong aptitude for rapid prototyping and competitive programming. Recommended focus: System Design to bridge into Senior roles.");
            setIsSummarizing(false);
        }, 2000);
    };

    const handleGenerateResume = () => {
        setResumeStep("generating");
        setTimeout(() => {
            setGeneratedResume(`[RESUME GENERATED FOR ${resumeData.company.toUpperCase()}]\n\nRAJESHWARI VANJARI\n${user.email} | ${user.location}\n\nSUMMARY\nInnovative Full Stack Developer with a proven track record. Passionate about tailoring solutions for ${resumeData.company}'s forward-thinking initiatives.\n\nEXPERIENCE\nSoftware Engineer - Tech Startups (2023-Present)\n- Developed scalable web apps using Next.js\n- Integrated AI features\n\nEDUCATION\nB.Tech in Computer Science, 2024`);
            setResumeStep("done");
        }, 2000);
    };

    const handleRefineResume = () => {
        setResumeStep("refining");
        setTimeout(() => {
            setGeneratedResume(prev => prev.replace("Innovative", "Results-driven (AI Refined)") + "\n\n[ATS Note]: Keywords optimized for 95% match.");
            setResumeStep("done");
        }, 1500);
    };

    const handleDownloadResume = () => {
        alert("Downloading PDF... (Print Feature temporarily disabled for fix)");
        // window.print(); // Re-enable if needed but user asked to reverse disturbances
    };

    const handleGenerateWriter = () => {
        if (!writerData.context || !writerData.recipient) return;
        setWriterStatus("generating");
        setTimeout(() => {
            const prefix = writerType === "email" ? "Subject: Inquiry regarding position\n\nDear" : "To";
            setGeneratedText(`${prefix} ${writerData.recipient},\n\nBased on the context provided: "${writerData.context}"...\n\nI am writing to formally express... [AI Generated Professional Content] \n\nSincerely,\n${user.name}`);
            setWriterStatus("done");
        }, 2000);
    };

    // Paid Plan Automation State
    const [automationTab, setAutomationTab] = useState<"github" | "linkedin">("github");
    const [automationTokens, setAutomationTokens] = useState(0);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [githubConnected, setGithubConnected] = useState(false);
    // LinkedIn Multi-Account State
    interface LinkedinAccount { id: string; name: string; avatar: string; }
    const [linkedinAccounts, setLinkedinAccounts] = useState<LinkedinAccount[]>([]);
    const [activeLinkedinAccount, setActiveLinkedinAccount] = useState<LinkedinAccount | null>(null);
    const [generatedPost, setGeneratedPost] = useState(""); // Content Engine State
    const [generatedImage, setGeneratedImage] = useState(""); // Nano Banana State
    const [linkedinUrl, setLinkedinUrl] = useState("");
    const [automationStatus, setAutomationStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
    const [statusMessage, setStatusMessage] = useState("");

    const [generatedResume, setGeneratedResume] = useState("");

    // Scheduler State

    // Scheduler State
    const [showScheduler, setShowScheduler] = useState(false);
    const [scheduleDate, setScheduleDate] = useState("");
    const [scheduleTime, setScheduleTime] = useState("");
    const [scheduledPosts, setScheduledPosts] = useState<any[]>([]);

    const { data: session } = useSession();

    // GitHub Real Integration State
    const [githubToken, setGithubToken] = useState("");
    const [showTokenInput, setShowTokenInput] = useState(false);
    const [repoName, setRepoName] = useState("");
    const [showRepoInput, setShowRepoInput] = useState(false);
    const [githubUser, setGithubUser] = useState<string | null>(null);
    const [repoFiles, setRepoFiles] = useState<any[]>([]);

    const verifyGithubToken = async (token: string) => {
        try {
            const service = new GithubService(token);
            const user = await service.getUser();
            setGithubUser(user.login);
            setGithubConnected(true);
            setGithubToken(token);
            setShowTokenInput(false);
        } catch (e) {
            console.error(e);
            localStorage.removeItem('github_pat');
        }
    };

    const handleConnectLinkedin = () => {
        // Simulated connection for demo
        const mockAccount: LinkedinAccount = {
            id: "demo_user",
            name: "Demo User",
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=demo"
        };
        setLinkedinAccounts(prev => [...prev, mockAccount]);
        setActiveLinkedinAccount(mockAccount);
    };

    // Check wallet and load subscription on mount
    useEffect(() => {
        const savedWallet = localStorage.getItem('wallet_data');
        const storedToken = localStorage.getItem('github_pat');
        const storedLinkedin = localStorage.getItem('linkedin_accounts');
        const isPro = localStorage.getItem('is_pro_member');
        const savedTokens = localStorage.getItem('automation_tokens');

        if (savedWallet) {
            // In a real app we would check transaction history or a specific flag
        }
        if (storedToken) {
            verifyGithubToken(storedToken);
        }
        if (storedLinkedin) {
            try {
                const accounts = JSON.parse(storedLinkedin);
                if (Array.isArray(accounts)) {
                    setLinkedinAccounts(accounts);
                    setActiveLinkedinAccount(accounts[0] || null);
                }
            } catch (e) { console.error("Failed to parse linked accounts"); }
        }
        if (isPro === 'true') {
            setIsSubscribed(true);
        }
        if (savedTokens) {
            setAutomationTokens(parseInt(savedTokens));
        }

        // Sync Real Session to Accounts
        if (session?.user) {
            const realAccount = {
                id: "real_user",
                name: session.user.name || "Real User",
                avatar: session.user.image || "https://api.dicebear.com/7.x/avataaars/svg?seed=real",
                isReal: true
            };
            setLinkedinAccounts(prev => {
                if (!prev.find(a => a.id === "real_user")) return [...prev, realAccount];
                return prev;
            });
            // Auto-select real account if just connected
            if (!activeLinkedinAccount) setActiveLinkedinAccount(realAccount);
        }
    }, [session]);

    const handleBuyToken = () => {
        const savedData = localStorage.getItem('wallet_data');
        let wallet = savedData ? JSON.parse(savedData) : { balance: 1500, transactions: [] };

        if (wallet.balance >= 10) {
            wallet.balance -= 10;
            wallet.transactions.unshift({
                id: Date.now(),
                type: "debit",
                title: "Purchased Automation Token",
                date: "Just now",
                amount: 10,
                status: "Completed"
            });
            localStorage.setItem('wallet_data', JSON.stringify(wallet));
            setAutomationTokens(prev => {
                const newVal = prev + 1;
                localStorage.setItem('automation_tokens', newVal.toString());
                return newVal;
            });
            alert("Token Purchased! Balance deducted: ₹10");
        } else {
            alert("Insufficient Wallet Balance!");
        }
    };

    const handleSubscribe = () => {
        const savedData = localStorage.getItem('wallet_data');
        let wallet: { balance: number; transactions: any[] } = { balance: 1500, transactions: [] };

        try {
            if (savedData) wallet = JSON.parse(savedData);
        } catch (e) {
            console.error("Wallet parse error", e);
        }

        // DEMO MODE: Auto-fund if balance is low
        if (wallet.balance < 500) {
            wallet.balance += 2000;
            wallet.transactions.unshift({
                id: Date.now(),
                type: "credit",
                title: "Demo Wallet Top-up",
                date: "Just now",
                amount: 2000,
                status: "Completed"
            });
            alert("Demo Mode: Wallet topped up with ₹2000 for testing! 🚀");
        }

        if (wallet.balance >= 500) {
            wallet.balance -= 500;
            wallet.transactions.unshift({
                id: Date.now(),
                type: "debit",
                title: "Subscribed to Pro Plan (3 Months)",
                date: "Just now",
                amount: 500,
                status: "Completed"
            });
            localStorage.setItem('wallet_data', JSON.stringify(wallet));
            setIsSubscribed(true);
            localStorage.setItem('is_pro_member', 'true');
            // Force save tokens as unlimited conceptually (or just high number if logic depends on it)
            localStorage.setItem('automation_tokens', '9999');

            alert("Subscribed Successfully! Unlimited automation for 3 months.");
        } else {
            alert(`Insufficient Wallet Balance: ₹${wallet.balance}. This shouldn't happen in Demo Mode.`);
        }
    };



    const checkAndDeductToken = () => {
        if (isSubscribed) return true;
        if (automationTokens > 0) {
            setAutomationTokens(prev => {
                const newVal = prev - 1;
                localStorage.setItem('automation_tokens', newVal.toString());
                return newVal;
            });
            return true;
        }
        alert("No tokens available! Please buy a token or subscribe.");
        return false;
    };

    const handleConnectGithub = async () => {
        const token = githubToken.trim();
        if (!token) return;
        setAutomationStatus("processing");
        setStatusMessage("Verifying Token...");
        try {
            console.log("Verifying token:", token.substring(0, 4) + "...");
            const service = new GithubService(token);
            const user = await service.getUser();
            console.log("User verified:", user.login);
            // Scope check
            if (!user.scopes.includes("repo")) {
                setAutomationStatus("error");
                setStatusMessage("Warning: 'repo' scope missing!");
                setTimeout(() => setAutomationStatus("idle"), 3000);
                // Don't return, allow them to proceed but warned
            }
            setGithubUser(user.login);
            setGithubConnected(true);
            setAutomationStatus("success");
            setStatusMessage(`Connected as ${user.login}`);
            localStorage.setItem('github_pat', token);
            setShowTokenInput(false);
            setTimeout(() => setAutomationStatus("idle"), 2000);
        } catch (e: any) {
            console.error("Connect Error Detailed:", e);
            setAutomationStatus("error");
            // Show more specific error if available
            const errorMsg = e.message === "Not authenticated" ? "Invalid Token (401)" : (e.message || "Auth Failed");
            setStatusMessage(errorMsg);
            setTimeout(() => setAutomationStatus("idle"), 2000);
        }
    };

    const handleCreateRepo = async () => {
        if (!repoName) return;
        if (!checkAndDeductToken()) return;

        setAutomationStatus("processing");
        setStatusMessage("Creating Repository...");
        try {
            const service = new GithubService(githubToken);
            await service.createRepo(repoName, "Created by CreaterSecure.Edu AI Agent");
            setAutomationStatus("success");
            setStatusMessage(`Repo '${repoName}' Created! 🚀`);
            setShowRepoInput(false);
            setRepoName("");
            setTimeout(() => setAutomationStatus("idle"), 2000);
        } catch (e: any) {
            setAutomationStatus("error");
            setStatusMessage(e.message || "Failed to create repo");
            setTimeout(() => setAutomationStatus("idle"), 2000);
        }
    }

    const handlePushFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        if (!checkAndDeductToken()) return;

        const files = Array.from(e.target.files);
        setAutomationStatus("processing");
        setStatusMessage(`Pushing ${files.length} files...`);

        try {
            let targetRepo = repoName || "creatersecure-demo";
            if (!repoName) {
                const input = window.prompt("Enter repository name to push to:", "creatersecure-demo");
                if (!input) {
                    setAutomationStatus("idle");
                    return;
                }
                targetRepo = input;
            }

            const service = new GithubService(githubToken);
            const user = await service.getUser();

            const filePayloads = await Promise.all(files.map(async file => {
                return new Promise<{ path: string, content: string | ArrayBuffer }>((resolve) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve({
                        path: file.webkitRelativePath || file.name,
                        content: reader.result as string | ArrayBuffer
                    });
                    reader.readAsArrayBuffer(file);
                });
            }));

            await service.pushFiles(user.login, targetRepo, filePayloads, "Agentic Push from CreaterSecure");

            setAutomationStatus("success");
            setStatusMessage("Code Pushed Successfully! 🚀");
            setTimeout(() => setAutomationStatus("idle"), 2000);

        } catch (e: any) {
            setAutomationStatus("error");
            setStatusMessage(e.message || "Failed to push");
            setTimeout(() => setAutomationStatus("idle"), 2000);
        }
    };

    const handlePullFiles = async () => {
        if (!checkAndDeductToken()) return;

        const targetRepo = window.prompt("Enter repository name to pull from:", repoName || "creatersecure-demo");
        if (!targetRepo) return;

        setAutomationStatus("processing");
        setStatusMessage("Fetching file list...");

        try {
            const service = new GithubService(githubToken);
            const user = await service.getUser();
            const contents = await service.getRepoContents(user.login, targetRepo);

            if (Array.isArray(contents)) {
                setRepoFiles(contents);
                setAutomationStatus("success");
                setStatusMessage(`Fetched ${contents.length} files`);
            } else {
                setAutomationStatus("error");
                setStatusMessage("Not a directory");
            }
            setTimeout(() => setAutomationStatus("idle"), 2000);

        } catch (e: any) {
            setAutomationStatus("error");
            setStatusMessage(e.message || "Failed to pull");
            setTimeout(() => setAutomationStatus("idle"), 2000);
        }
    };





    const handleRemoveLinkedinAccount = (id: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent switching to account when removing
        const updatedAccounts = linkedinAccounts.filter(acc => acc.id !== id);
        setLinkedinAccounts(updatedAccounts);
        localStorage.setItem('linkedin_accounts', JSON.stringify(updatedAccounts));

        // If we removed the active account, switch to another or null
        if (activeLinkedinAccount?.id === id) {
            setActiveLinkedinAccount(updatedAccounts[0] || null);
        }
    };

    const handleUrlConnect = () => {
        if (!linkedinUrl.includes("linkedin.com")) {
            alert("Please enter a valid LinkedIn URL");
            return;
        }

        setAutomationStatus("processing");
        setStatusMessage("Analyzing Profile URL...");

        // Parse Name from URL
        // e.g. https://www.linkedin.com/in/rajeshwari-vanjari -> Rajeshwari Vanjari
        let name = "LinkedIn User";
        try {
            const path = linkedinUrl.split("linkedin.com")[1];
            // Handle /in/username or /feed/ or other paths
            if (path.includes("/in/")) {
                const parts = path.split("/in/")[1].split("/")[0].split("-");
                name = parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
            } else if (path.includes("feed")) {
                name = user.name || "My Feed Profile";
            }
        } catch (e) {
            name = "Connected User";
        }

        setTimeout(() => {
            const newAccount = {
                id: `li_${Date.now()}`,
                name: name,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
                isReal: true // Mark as "Real" since it came from user input
            };

            const updatedAccounts = [...linkedinAccounts, newAccount];
            setLinkedinAccounts(updatedAccounts);
            setActiveLinkedinAccount(newAccount);
            localStorage.setItem('linkedin_accounts', JSON.stringify(updatedAccounts));

            setAutomationStatus("success");
            setStatusMessage(`Connected to ${name} 🚀`);
            setLinkedinUrl("");
            setTimeout(() => setAutomationStatus("idle"), 2000);
        }, 1500);
    };

    // Updated automation handler
    const handleAutomationAction = (action: string) => {
        if (!checkAndDeductToken()) return;

        setAutomationStatus("processing");
        if (action === "generate_post") {
            setStatusMessage("Analyzing certificates & profile...");
            setTimeout(() => {
                setStatusMessage("Drafting professional content...");
                setTimeout(() => {
                    const samplePost = `🚀 Thrilled to share my latest achievement! 🎓\n\nI just received a new certification in Web Development. It's been an incredible journey learning Next.js and AI integration.\n\nBig thanks to the team at CreaterSecure.Edu for the support! #WebDev #AI #Growth`;
                    setGeneratedPost(samplePost);
                    setAutomationStatus("success");
                    setStatusMessage("Content Drafted! ✍️");
                    setTimeout(() => setAutomationStatus("idle"), 2000);
                }, 1500);
            }, 1000);
        } else {
            setStatusMessage("Processing...");
            setTimeout(() => {
                setAutomationStatus("success");
                let msg = "";
                if (action === "nano") {
                    msg = "Nano Banana generated art based on your profile! 🍌🎨";
                    setGeneratedImage(`https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=400&h=300`); // Placeholder AI Art
                }
                else if (action === "schedule") msg = "Post scheduled for optimal engagement time! 📅";
                else msg = `${action} completed successfully!`;

                setStatusMessage(msg);
                setTimeout(() => setAutomationStatus("idle"), 2000);
            }, 2000);
        }
    };

    const handleSchedulePost = () => {
        if (!checkAndDeductToken()) return;
        if (!scheduleDate || !scheduleTime) {
            alert("Please select both date and time!");
            return;
        }

        const newPost = {
            id: Date.now(),
            content: generatedPost,
            image: generatedImage,
            date: scheduleDate,
            time: scheduleTime,
            platform: "LinkedIn"
        };

        setScheduledPosts(prev => [...prev, newPost]);
        setShowScheduler(false);
        setGeneratedPost("");
        setGeneratedImage("");
        setScheduleDate("");
        setScheduleTime("");
        setAutomationStatus("success");
        setStatusMessage("Post Scheduled Successfully! 📅");
        setTimeout(() => setAutomationStatus("idle"), 2000);
    };

    return (
        <div id="main-wrapper" className="min-h-screen bg-neon-dark text-white selection:bg-neon-cyan selection:text-neon-dark">
            <Navbar />
            <AIBot context={{ user, certificates }} />

            <div className="pt-24 px-4 pb-20 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    {/* Left: Profile Details */}
                    <div className="lg:col-span-2">
                        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-8">
                            <div className="relative group">
                                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full p-[2px] bg-gradient-to-tr from-neon-blue via-neon-purple to-neon-cyan">
                                    <img
                                        src={user.image}
                                        alt={user.name}
                                        className="w-full h-full rounded-full object-cover border-4 border-black"
                                    />
                                </div>
                                <button className="absolute bottom-0 right-0 p-2 bg-neon-blue rounded-full text-black hover:scale-110 transition-transform">
                                    <Sparkles className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="flex-1 text-center md:text-left space-y-2">
                                <div className="flex flex-col md:flex-row items-center gap-4">
                                    <h1 className="text-3xl font-bold">{user.name}</h1>
                                    <span className="px-3 py-1 bg-neon-purple/20 text-neon-purple rounded-full text-xs font-bold border border-neon-purple/50">
                                        Rank #{user.stats.rank}
                                    </span>
                                </div>
                                <p className="text-gray-400 flex items-center justify-center md:justify-start gap-2">
                                    <Mail className="w-4 h-4" /> {user.email}
                                </p>
                                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-300">
                                    <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4 text-neon-cyan" /> {user.degree} - {user.stream}</span>
                                    <span className="flex items-center gap-1"><BookOpen className="w-4 h-4 text-neon-cyan" /> {user.year}</span>
                                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-neon-cyan" /> {user.location}</span>
                                    <span className="flex items-center gap-1 text-neon-blue font-bold">{user.college}</span>
                                </div>
                                <p className="text-gray-400 max-w-xl pt-2">{user.bio}</p>

                                <div className="pt-4 flex gap-4 justify-center md:justify-start">
                                    <button
                                        onClick={() => setIsRankModalOpen(true)}
                                        className="px-6 py-2 bg-gradient-to-r from-neon-blue to-neon-purple text-black font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
                                    >
                                        <Trophy className="w-4 h-4" />
                                        View Rank / Position
                                    </button>
                                </div>
                            </div>
                        </div>


                        <div className="border-t border-white/10 mb-8">
                            <div className="flex justify-center gap-12">
                                <button
                                    onClick={() => setActiveTab("certificates")}
                                    className={`flex items-center gap-2 py-4 text-sm font-medium border-t-2 transition-colors ${activeTab === "certificates" ? "border-white text-white" : "border-transparent text-gray-500 hover:text-gray-300"
                                        }`}
                                >
                                    <Award className="w-4 h-4" />
                                    CERTIFICATES
                                </button>
                                <button
                                    onClick={() => setActiveTab("feedbacks")}
                                    className={`flex items-center gap-2 py-4 text-sm font-medium border-t-2 transition-colors ${activeTab === "feedbacks" ? "border-white text-white" : "border-transparent text-gray-500 hover:text-gray-300"
                                        }`}
                                >
                                    <MessageSquare className="w-4 h-4" />
                                    FEEDBACKS
                                </button>
                                <button
                                    onClick={() => setActiveTab("teams")}
                                    className={`flex items-center gap-2 py-4 text-sm font-medium border-t-2 transition-colors ${activeTab === "teams" ? "border-white text-white" : "border-transparent text-gray-500 hover:text-gray-300"
                                        }`}
                                >
                                    <Users className="w-4 h-4" />
                                    TEAMS
                                </button>
                                <button
                                    onClick={() => setActiveTab("badges")}
                                    className={`flex items-center gap-2 py-4 text-sm font-medium border-t-2 transition-colors relative ${activeTab === "badges" ? "border-white text-white" : "border-transparent text-gray-500 hover:text-gray-300"
                                        }`}
                                >
                                    <Shield className="w-4 h-4" />
                                    BADGES
                                    {badges.length > 0 && (
                                        <span className="absolute -top-1 -right-4 bg-neon-purple text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse shadow-[0_0_10px_rgba(189,0,255,0.5)]">
                                            {badges.length}
                                        </span>
                                    )}
                                </button>
                                <button
                                    onClick={() => setActiveTab("network")}
                                    className={`flex items-center gap-2 py-4 text-sm font-medium border-t-2 transition-colors ${activeTab === "network" ? "border-white text-white" : "border-transparent text-gray-500 hover:text-gray-300"
                                        }`}
                                >
                                    <UserPlus className="w-4 h-4" />
                                    NETWORK
                                </button>
                            </div>
                        </div>

                        {/* Content Grid */}
                        <div className="min-h-[300px]">
                            {activeTab === "certificates" && (
                                <div className="max-w-xl mx-auto space-y-8">
                                    {/* Add New Certificate Button (as a small bar on top) */}
                                    <button
                                        onClick={() => setIsAddCertModalOpen(true)}
                                        className="w-full py-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center gap-2 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                                    >
                                        <Plus className="w-5 h-5" />
                                        <span>Add New Certificate</span>
                                    </button>

                                    {certificates.map((cert, idx) => (
                                        <div key={idx} className="bg-black/40 border border-white/10 rounded-xl overflow-hidden shadow-lg backdrop-blur-sm">
                                            {/* Post Header */}
                                            <div className="p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple p-[2px]">
                                                        <img src={user.image} alt={user.name} className="w-full h-full rounded-full object-cover" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-white text-sm">{user.name}</h4>
                                                        <p className="text-xs text-gray-400">Certified by {cert.issuer} • {cert.date}</p>
                                                    </div>
                                                </div>
                                                <button className="text-gray-500 hover:text-white">
                                                    <MoreHorizontal className="w-5 h-5" />
                                                </button>
                                            </div>

                                            {/* Post Media (Certificate Image) */}
                                            <div className="w-full bg-gray-900 border-y border-white/5">
                                                {cert.fileUrl ? (
                                                    (cert.fileUrl.match(/\.(jpg|jpeg|png|webp)$/i) || (!cert.fileUrl.endsWith(".pdf") && cert.fileUrl.startsWith("blob:"))) ? (
                                                        <img src={cert.fileUrl} alt={cert.title} className="w-full h-auto object-contain max-h-[500px]" />
                                                    ) : (
                                                        <div className="aspect-video w-full flex flex-col items-center justify-center bg-gray-800 text-gray-500">
                                                            <FileText className="w-16 h-16 mb-2" />
                                                            <p>PDF Document</p>
                                                            <button
                                                                onClick={() => window.open(cert.fileUrl, "_blank")}
                                                                className="mt-4 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 text-white text-sm"
                                                            >
                                                                View Document
                                                            </button>
                                                        </div>
                                                    )
                                                ) : (
                                                    // Placeholder for certificates without files (legacy or manual add)
                                                    <div className="aspect-[2/1] bg-gradient-to-br from-gray-900 to-black flex flex-col items-center justify-center p-8 text-center text-gray-500">
                                                        <Award className="w-16 h-16 text-neon-purple/50 mb-4" />
                                                        <h3 className="text-xl font-bold text-gray-300">{cert.title}</h3>
                                                        <p className="text-sm border border-white/10 px-3 py-1 rounded-full mt-2">{cert.issuer}</p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Post Actions */}
                                            <div className="p-4">
                                                <div className="flex actions items-center gap-6 mb-4">
                                                    <motion.button
                                                        onClick={() => handleLike(idx)}
                                                        whileTap={{ scale: 0.8 }}
                                                        animate={cert.isLiked ? { scale: [1, 1.5, 1], rotate: [0, 15, -15, 0] } : { scale: 1 }}
                                                        transition={{ duration: 0.4 }}
                                                        className="flex items-center gap-2 text-white hover:text-cyan-400 transition-colors group relative"
                                                    >
                                                        <Heart className={`w-6 h-6 transition-all duration-300 ${cert.isLiked ? "fill-cyan-400 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" : "group-hover:text-cyan-400"}`} />
                                                        {cert.isLiked && (
                                                            <motion.div
                                                                initial={{ opacity: 1, scale: 0.5, y: 0 }}
                                                                animate={{ opacity: 0, scale: 2, y: -20 }}
                                                                transition={{ duration: 0.8 }}
                                                                className="absolute -top-4 -right-2 pointer-events-none"
                                                            >
                                                                <Sparkles className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                                                            </motion.div>
                                                        )}
                                                    </motion.button>
                                                    <button
                                                        onClick={() => toggleComments(idx)}
                                                        className="flex items-center gap-2 text-white hover:text-neon-blue transition-colors"
                                                    >
                                                        <MessageSquare className="w-6 h-6" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleShare(cert.title)}
                                                        className="flex items-center gap-2 text-white hover:text-green-400 transition-colors"
                                                    >
                                                        <Share2 className="w-6 h-6" />
                                                    </button>
                                                </div>

                                                <div className="space-y-2">
                                                    <p className="text-sm font-bold text-white">{cert.likes || 0} likes</p>
                                                    <div className="text-sm">
                                                        <span className="font-bold text-white mr-2">{user.name}</span>
                                                        <span className="text-gray-300">{cert.description || `Proud to satisfy the requirements for ${cert.title}! 🚀`}</span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2 mt-2">
                                                        <span className="text-xs text-neon-blue">#{cert.issuer.replace(/\s+/g, '')}</span>
                                                        <span className="text-xs text-neon-blue">#Certification</span>
                                                        <span className="text-xs text-neon-blue">#Achievement</span>
                                                    </div>

                                                    <p
                                                        onClick={() => toggleComments(idx)}
                                                        className="text-xs text-gray-500 cursor-pointer hover:text-gray-300 mt-2"
                                                    >
                                                        {openComments[idx] ? "Hide comments" : `View all ${cert.comments || 0} comments`}
                                                    </p>

                                                    {/* Comments Section */}
                                                    {openComments[idx] && (
                                                        <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
                                                            {cert.commentsList?.map((comment, cIdx) => (
                                                                <div key={cIdx} className="text-sm">
                                                                    <span className="font-bold text-white mr-2">{comment.user}</span>
                                                                    <span className="text-gray-300">{comment.text}</span>
                                                                    <p className="text-[10px] text-gray-500">{comment.date}</p>
                                                                </div>
                                                            ))}

                                                            <div className="flex gap-2 mt-2">
                                                                <input
                                                                    type="text"
                                                                    value={commentInputs[idx] || ""}
                                                                    onChange={(e) => handleCommentChange(idx, e.target.value)}
                                                                    placeholder="Add a comment..."
                                                                    className="flex-1 bg-transparent border-b border-white/10 py-1 text-sm text-white focus:border-neon-blue outline-none"
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter') handleAddComment(idx);
                                                                    }}
                                                                />
                                                                <button
                                                                    onClick={() => handleAddComment(idx)}
                                                                    disabled={!commentInputs[idx]}
                                                                    className="text-neon-blue text-sm font-bold disabled:opacity-50"
                                                                >
                                                                    Post
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === "feedbacks" && (
                                <div className="space-y-4">
                                    {feedbacks.map((feedback, idx) => (
                                        <div key={idx} className="bg-white/5 rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <h3 className="font-bold text-white">{feedback.name}</h3>
                                                    <p className="text-xs text-neon-blue">{feedback.role}</p>
                                                </div>
                                                <div className="flex gap-1">
                                                    {[...Array(feedback.rating)].map((_, i) => <span key={i} className="text-yellow-500 text-xs">★</span>)}
                                                </div>
                                            </div>
                                            <p className="text-gray-300 text-sm leading-relaxed">"{feedback.comment}"</p>
                                            <div className="mt-3 flex gap-2">
                                                <span className={`text-[10px] px-2 py-1 rounded-full border ${feedback.type === "Project"
                                                    ? "bg-purple-500/10 border-purple-500/30 text-purple-400"
                                                    : "bg-green-500/10 border-green-500/30 text-green-400"
                                                    }`}>
                                                    {feedback.type}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === "teams" && (
                                <div className="space-y-6">
                                    {myTeam.length === 0 ? (
                                        <div className="text-center py-12 text-gray-500 bg-white/5 rounded-xl border border-white/10">
                                            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                            <p>No team members added yet.</p>
                                            <p className="text-xs text-gray-600 mt-2">Go to "Find Team" to add members!</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {myTeam.map((member, idx) => (
                                                <div key={idx} className="bg-black/40 border border-white/10 rounded-2xl p-5 flex flex-col gap-4 hover:border-neon-blue/40 transition-all group relative">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <img src={member.image} alt={member.name} className="w-12 h-12 rounded-full object-cover border-2 border-neon-blue/20" />
                                                            <div>
                                                                <h3 className="font-bold text-white">{member.name}</h3>
                                                                <p className="text-xs text-neon-blue">{member.role}</p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => handleRemoveTeamMember(member.name)}
                                                            className="text-gray-500 hover:text-red-500 transition-colors p-1"
                                                            title="Remove from Team"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {member.skills?.slice(0, 3).map((skill: string, sIdx: number) => (
                                                            <span key={sIdx} className="text-[10px] bg-white/10 px-2 py-1 rounded-md text-gray-300">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>

                                                    <div className="flex items-center justify-between text-xs text-gray-500 font-mono mt-auto pt-2 border-t border-white/5">
                                                        <span>{member.college}</span>
                                                        <div className="flex items-center gap-1 text-yellow-500">
                                                            <Star className="w-3 h-3 fill-current" />
                                                            {member.rating}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "badges" && (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                    {/* Add Badge Card */}
                                    <div
                                        onClick={() => setIsAddBadgeModalOpen(true)}
                                        className="aspect-square border-2 border-dashed border-white/10 rounded-2xl flex flex-col justify-center items-center text-gray-500 hover:border-pink-500 hover:text-pink-500 transition-colors cursor-pointer group"
                                    >
                                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-3 group-hover:bg-pink-500/10 transition-colors">
                                            <Plus className="w-8 h-8" />
                                        </div>
                                        <span className="text-sm font-bold">Add Badge</span>
                                    </div>

                                    {badges.map((badge) => (
                                        <div key={badge.id} className="aspect-square bg-gradient-to-b from-white/5 to-black border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center text-center relative group hover:border-neon-purple/50 transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(189,0,255,0.2)]">
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Medal className="w-4 h-4 text-yellow-500" />
                                            </div>
                                            <div className="w-20 h-20 mb-3 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                                                <img src={badge.imageUrl} alt={badge.name} className="w-full h-full object-contain" />
                                            </div>
                                            <h3 className="font-bold text-white text-sm">{badge.name}</h3>
                                            <p className="text-[10px] text-gray-400 mt-1">{badge.date}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === "network" && (
                                <div className="space-y-4">
                                    {network.length === 0 ? (
                                        <div className="text-center py-12 text-gray-500 bg-white/5 rounded-xl border border-white/10">
                                            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                            <p>You haven't followed anyone yet.</p>
                                            <p className="text-xs text-gray-600 mt-2">Visit Senior Connect to find mentors!</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {network.map((person) => (
                                                <div key={person.id} className="bg-black/40 border border-white/10 rounded-xl p-4 flex items-center justify-between group hover:border-neon-cyan/30 transition-all">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-12 h-12 rounded-full p-[2px] ${person.isRestricted ? "bg-red-500/50" : "bg-gradient-to-tr from-neon-blue to-neon-purple"}`}>
                                                            <img src={person.avatar} alt={person.name} className="w-full h-full rounded-full object-cover border-2 border-black" />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-bold text-white text-sm flex items-center gap-2">
                                                                {person.name}
                                                                {person.isRestricted && <span className="text-[10px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded">Restricted</span>}
                                                            </h3>
                                                            <p className="text-xs text-neon-blue">{person.role}</p>
                                                            <p className="text-[10px] text-gray-500">{person.college}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setActiveChat(person); }}
                                                            title="Chat"
                                                            className="p-2 bg-white/10 hover:bg-neon-blue hover:text-black rounded-lg transition-colors text-white"
                                                        >
                                                            <MessageSquare className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleToggleRestrict(person.id); }}
                                                            title={person.isRestricted ? "Unrestrict" : "Restrict"}
                                                            className={`p-2 rounded-lg transition-colors ${person.isRestricted ? "bg-red-500 text-white" : "bg-white/10 text-gray-400 hover:text-red-500 hover:bg-red-500/10"}`}
                                                        >
                                                            <Shield className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleUnfollow(person.id); }}
                                                            title="Unfollow"
                                                            className="p-2 bg-white/10 hover:bg-red-500/20 hover:text-red-500 text-gray-400 rounded-lg transition-colors"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>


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
                                                className="flex-1 bg-black border border-white/10 rounded-full px-4 py-2 text-sm text-white focus:border-neon-cyan outline-none"
                                            />
                                            <button
                                                type="submit"
                                                disabled={!newMessage.trim()}
                                                className="p-2.5 bg-neon-cyan text-black rounded-full hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all"
                                            >
                                                <Send size={18} />
                                            </button>
                                        </form>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>  {/* Closing lg:col-span-2 */}

                    {/* Right Sidebar Column */}
                    <div className="space-y-6">
                        {/* Right: Activity Graph */}
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <BarChart2 className="w-5 h-5 text-neon-cyan" />
                                Performance Histogram
                            </h3>
                            <div className="relative h-40 mt-6">
                                {/* Grid Lines */}
                                <div className="absolute inset-0 flex flex-col justify-between text-xs text-gray-600">
                                    <div className="border-b border-white/5 w-full h-0"></div>
                                    <div className="border-b border-white/5 w-full h-0"></div>
                                    <div className="border-b border-white/5 w-full h-0"></div>
                                    <div className="border-b border-white/5 w-full h-0"></div>
                                    <div className="border-b border-white/10 w-full h-0"></div>
                                </div>

                                {/* Bars */}
                                <div className="absolute inset-0 flex items-end justify-between px-2">
                                    {activityData.map((data) => (
                                        <div key={data.year} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">
                                            <div className="flex gap-1 md:gap-2 items-end justify-center w-full">
                                                {/* Events Bar */}
                                                <div className="flex flex-col items-center group relative">
                                                    <span className="text-[10px] text-neon-blue mb-1 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-4 font-bold">{data.events}</span>
                                                    <motion.div
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${data.events * 5}%` }}
                                                        className="w-3 md:w-6 bg-neon-blue/80 hover:bg-neon-blue rounded-t-sm transition-colors"
                                                    />
                                                </div>

                                                {/* Winnings Bar */}
                                                <div className="flex flex-col items-center group relative">
                                                    <span className="text-[10px] text-neon-purple mb-1 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-4 font-bold">{data.winnings}</span>
                                                    <motion.div
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${data.winnings * 10}%` }}
                                                        className="w-3 md:w-6 bg-neon-purple/80 hover:bg-neon-purple rounded-t-sm transition-colors"
                                                    />
                                                </div>
                                                {/* Projects Bar */}
                                                <div className="flex flex-col items-center group relative">
                                                    <span className="text-[10px] text-green-400 mb-1 opacity-0 group-hover:opacity-100 transition-opacity absolute -top-4 font-bold">{data.projects}</span>
                                                    <motion.div
                                                        initial={{ height: 0 }}
                                                        animate={{ height: `${data.projects * 8}%` }}
                                                        className="w-3 md:w-6 bg-green-500/80 hover:bg-green-400 rounded-t-sm transition-colors"
                                                    />
                                                </div>
                                            </div>
                                            <span className="text-xs text-gray-400 font-medium mt-2">{data.year}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-center gap-6 mt-6 text-xs text-gray-400 bg-black/20 py-3 rounded-xl">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-neon-blue rounded-sm" />
                                    <span>Events</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-neon-purple rounded-sm" />
                                    <span>Winnings</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-sm" />
                                    <span>Projects</span>
                                </div>
                            </div>
                        </div>

                        {/* AI Career Tools Section */}
                        <div className="space-y-6">

                            {/* AI Insights (Moved here) */}
                            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-[40px]" />
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 relative z-10">
                                    <Sparkles className="w-5 h-5 text-green-400" />
                                    AI Insights
                                </h3>
                                {!aiSummary ? (
                                    <div className="text-center py-4 relative z-10">
                                        <p className="text-sm text-gray-400 mb-4">Get a detailed analysis of your performance growth.</p>
                                        <button
                                            onClick={handleSummarize}
                                            disabled={isSummarizing}
                                            className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                        >
                                            <BarChart2 className="w-4 h-4" />
                                            {isSummarizing ? "Analyzing Stats..." : "Analyze Performance"}
                                        </button>
                                    </div>
                                ) : (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="p-4 bg-black/40 rounded-xl border border-white/10 text-sm text-gray-300 leading-relaxed relative z-10"
                                    >
                                        {aiSummary}
                                    </motion.div>
                                )}
                            </div>

                            {/* AI Resume Writer */}
                            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-neon-blue/10 rounded-full blur-[40px]" />
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 relative z-10">
                                    <FileText className="w-5 h-5 text-neon-blue" />
                                    AI Resume Architect
                                </h3>

                                {resumeStep === "input" ? (
                                    <div className="space-y-4 relative z-10">
                                        <div>
                                            <label className="text-xs text-gray-400 block mb-1">Target Company</label>
                                            <select
                                                className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-neon-blue outline-none"
                                                value={resumeData.company}
                                                onChange={(e) => setResumeData({ ...resumeData, company: e.target.value })}
                                            >
                                                {["Google", "Microsoft", "Amazon", "Netflix", "IBM", "TCS", "Accenture", "Startup"].map(c => <option key={c}>{c}</option>)}
                                            </select>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-xs text-gray-400 block mb-1">Template</label>
                                                <select
                                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-neon-blue outline-none"
                                                    value={resumeData.template}
                                                    onChange={(e) => setResumeData({ ...resumeData, template: e.target.value })}
                                                >
                                                    <option>Harvard Style</option>
                                                    <option>Creative</option>
                                                    <option>Minimalist</option>
                                                    <option>Tech Heavy</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-400 block mb-1">Role</label>
                                                <input
                                                    type="text"
                                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-neon-blue outline-none"
                                                    value={resumeData.role}
                                                    onChange={(e) => setResumeData({ ...resumeData, role: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleGenerateResume}
                                            className="w-full py-3 bg-neon-blue text-black font-bold rounded-xl hover:bg-neon-cyan transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Sparkles className="w-4 h-4" /> Generate Resume
                                        </button>
                                    </div>
                                ) : (
                                    <div className="relative z-10">
                                        {(resumeStep === "generating" || resumeStep === "refining") ? (
                                            <div className="text-center py-8">
                                                <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                                <p className="text-sm text-neon-blue animate-pulse">
                                                    {resumeStep === "generating" ? "Analyzing ATS requirements..." : "Polishing visuals..."}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <div className="bg-white/10 p-4 rounded-xl h-96 overflow-y-auto custom-scrollbar border border-white/5 relative">
                                                    {generatedResume ? (
                                                        <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-gray-300">
                                                            {generatedResume}
                                                        </p>
                                                    ) : (
                                                        <p className="text-gray-500 text-center mt-10">Generating...</p>
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={handleRefineResume}
                                                        className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors"
                                                    >
                                                        ✨ Refine
                                                    </button>
                                                    <button
                                                        onClick={handleDownloadResume}
                                                        className="flex-1 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-xs font-bold transition-colors text-white"
                                                    >
                                                        ⬇ Download PDF
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => setResumeStep("input")}
                                                    className="w-full text-xs text-gray-500 hover:text-white"
                                                >
                                                    Start Over
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* AI Professional Writer */}
                            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-neon-purple/10 rounded-full blur-[40px]" />
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 relative z-10">
                                    <Mail className="w-5 h-5 text-neon-purple" />
                                    Professional Composer
                                </h3>

                                <div className="flex bg-black/50 p-1 rounded-xl mb-4 relative z-10">
                                    <button
                                        onClick={() => setWriterType("email")}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${writerType === "email" ? "bg-neon-purple text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                                    >
                                        Email
                                    </button>
                                    <button
                                        onClick={() => setWriterType("letter")}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${writerType === "letter" ? "bg-neon-purple text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                                    >
                                        Letter
                                    </button>
                                </div>

                                {writerStatus === "idle" ? (
                                    <div className="space-y-3 relative z-10">
                                        <input
                                            type="text"
                                            placeholder="Recipient Name / Org"
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-neon-purple outline-none"
                                            value={writerData.recipient}
                                            onChange={(e) => setWriterData({ ...writerData, recipient: e.target.value })}
                                        />
                                        <textarea
                                            placeholder="Briefly explain the context (e.g., 'Asking for a raise due to high performance', 'Applying for leave')..."
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:border-neon-purple outline-none h-24 resize-none"
                                            value={writerData.context}
                                            onChange={(e) => setWriterData({ ...writerData, context: e.target.value })}
                                        />
                                        <button
                                            onClick={handleGenerateWriter}
                                            disabled={!writerData.context || !writerData.recipient}
                                            className="w-full py-3 bg-neon-purple text-white font-bold rounded-xl hover:bg-neon-pink transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Sparkles className="w-4 h-4" /> Write {writerType === "email" ? "Email" : "Letter"}
                                        </button>
                                    </div>
                                ) : writerStatus === "generating" ? (
                                    <div className="text-center py-8 relative z-10">
                                        <div className="w-10 h-10 border-4 border-neon-purple border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                        <p className="text-sm text-neon-purple animate-pulse">Composing {writerType}...</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3 relative z-10">
                                        <div className="bg-white/10 p-3 rounded-lg text-xs h-40 overflow-y-auto whitespace-pre-wrap text-gray-300 leading-relaxed">
                                            {generatedText}
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    navigator.clipboard.writeText(generatedText);
                                                    alert("Copied!");
                                                }}
                                                className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors"
                                            >
                                                Copy Text
                                            </button>
                                            <button
                                                onClick={() => setWriterStatus("idle")}
                                                className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-gray-400 rounded-lg text-xs font-bold transition-colors"
                                            >
                                                Create New
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>





                        {/* Paid Plan Automation */}
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-[40px]" />
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 relative z-10">
                                <CreditCard className="w-5 h-5 text-yellow-500" />
                                Paid Plan Automation
                            </h3>

                            {/* Wallet Info Header */}
                            <div className="flex justify-between items-center mb-6 bg-black/40 p-3 rounded-xl border border-white/5 relative z-10">
                                <div>
                                    <p className="text-[10px] text-gray-400">Tokens</p>
                                    <p className="font-bold text-yellow-500">{isSubscribed ? "UNLIMITED" : automationTokens}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-400">Status</p>
                                    <p className={`font-bold text-xs ${isSubscribed ? "text-neon-cyan" : "text-gray-300"}`}>
                                        {isSubscribed ? "PRO MEMBER" : "FREE TIER"}
                                    </p>
                                </div>
                            </div>

                            {/* Buy Options */}
                            {!isSubscribed && (
                                <div className="grid grid-cols-2 gap-3 mb-6 relative z-10">
                                    <button
                                        onClick={handleBuyToken}
                                        className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-3 text-left transition-colors group"
                                    >
                                        <p className="text-[10px] text-gray-400 group-hover:text-yellow-500 transition-colors">One-time Use</p>
                                        <p className="font-bold text-sm text-white">Buy Token</p>
                                        <p className="text-[10px] text-neon-blue mt-1">₹10</p>
                                    </button>
                                    <button
                                        onClick={handleSubscribe}
                                        className="bg-neon-blue/10 hover:bg-neon-blue/20 border border-neon-blue/30 rounded-xl p-3 text-left transition-colors group"
                                    >
                                        <p className="text-[10px] text-neon-blue group-hover:text-white transition-colors">3 Months Plan</p>
                                        <p className="font-bold text-sm text-neon-cyan">Go Pro</p>
                                        <p className="text-[10px] text-white mt-1">₹500</p>
                                    </button>
                                </div>
                            )}

                            {/* Automation Tabs */}
                            <div className="flex bg-black/50 p-1 rounded-xl mb-4 relative z-10">
                                <button
                                    onClick={() => setAutomationTab("github")}
                                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${automationTab === "github" ? "bg-white text-black shadow-lg" : "text-gray-400 hover:text-white"}`}
                                >
                                    <Github className="w-3 h-3" /> GitHub
                                </button>
                                <button
                                    onClick={() => setAutomationTab("linkedin")}
                                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${automationTab === "linkedin" ? "bg-[#0A66C2] text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                                >
                                    <Linkedin className="w-3 h-3" /> LinkedIn
                                </button>
                            </div>

                            {/* Content Area */}
                            <div className="relative z-10 space-y-4">
                                {automationTab === "github" ? (
                                    <>
                                        {!githubConnected ? (
                                            <div className="text-center py-6 border border-dashed border-white/20 rounded-xl bg-black/20 space-y-3">
                                                <Github className="w-8 h-8 mx-auto text-gray-500" />
                                                <div className="flex flex-col gap-1">
                                                    <p className="text-[10px] text-gray-400">Enter GitHub Personal Access Token (PAT)</p>
                                                    <a href="https://github.com/settings/tokens/new?scopes=repo,user" target="_blank" rel="noopener noreferrer" className="text-[9px] text-neon-blue underline hover:text-white">
                                                        Need a token? Click here to generate
                                                    </a>
                                                </div>
                                                <input
                                                    type="password"
                                                    placeholder="Paste token (starts with ghp_...)"
                                                    value={githubToken}
                                                    onChange={e => setGithubToken(e.target.value)}
                                                    className={`bg-black/50 border rounded-lg px-2 py-1 text-xs w-3/4 text-center outline-none ${githubToken && !githubToken.trim().match(/^(ghp_|github_pat_)/) ? "border-red-500 focus:border-red-500" : "border-white/10 focus:border-white/30"}`}
                                                />
                                                {githubToken && !githubToken.trim().match(/^(ghp_|github_pat_)/) && (
                                                    <p className="text-[9px] text-red-400">Warning: Token usually starts with 'ghp_' or 'github_pat_'</p>
                                                )}
                                                <button
                                                    onClick={handleConnectGithub}
                                                    disabled={!githubToken}
                                                    className="text-xs bg-white text-black px-4 py-2 rounded-lg font-bold hover:bg-gray-200 disabled:opacity-50"
                                                >
                                                    Connect GitHub
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between text-[10px] text-green-400 bg-green-900/20 px-3 py-1.5 rounded-lg border border-green-500/20">
                                                    <span className="flex items-center gap-1">● Connected as {githubUser}</span>
                                                    <button onClick={() => setGithubConnected(false)} className="underline opacity-50 hover:opacity-100">Disconnect</button>
                                                </div>

                                                {/* Create Repo Section */}
                                                {!showRepoInput ? (
                                                    <button onClick={() => setShowRepoInput(true)} className="w-full bg-white/5 hover:bg-white/10 p-2 rounded-lg text-center border border-white/10 flex items-center justify-center gap-2">
                                                        <Plus className="w-3 h-3 text-green-400" />
                                                        <span className="text-[10px] font-bold">Create New Repository</span>
                                                    </button>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Repo Name"
                                                            value={repoName}
                                                            onChange={e => setRepoName(e.target.value)}
                                                            className="flex-1 bg-black/50 border border-white/10 rounded-lg px-2 py-1.5 text-xs focus:border-green-500/50 outline-none"
                                                        />
                                                        <button onClick={handleCreateRepo} className="bg-green-500 text-black p-1.5 rounded-lg hover:bg-green-400"><Plus className="w-3 h-3" /></button>
                                                        <button onClick={() => setShowRepoInput(false)} className="bg-white/10 text-white p-1.5 rounded-lg hover:bg-white/20"><X className="w-3 h-3" /></button>
                                                    </div>
                                                )}

                                                {/* Action Buttons */}
                                                <div className="grid grid-cols-2 gap-2">
                                                    <label className="bg-white/5 hover:bg-white/10 p-2 rounded-lg text-center border border-white/10 cursor-pointer flex flex-col items-center justify-center gap-1 group">
                                                        <Upload className="w-4 h-4 text-neon-blue group-hover:scale-110 transition-transform" />
                                                        <span className="text-[10px]">Push Local Files (Folder Supported)</span>
                                                        <input
                                                            type="file"
                                                            multiple
                                                            className="hidden"
                                                            onChange={handlePushFiles}
                                                            {...{ webkitdirectory: "", directory: "" }} // Enable folder selection
                                                        />
                                                    </label>
                                                    <button onClick={handlePullFiles} className="bg-white/5 hover:bg-white/10 p-2 rounded-lg text-center border border-white/10 flex flex-col items-center justify-center gap-1 group">
                                                        <Upload className="w-4 h-4 text-neon-purple rotate-180 group-hover:scale-110 transition-transform" />
                                                        <span className="text-[10px]">Pull & List Files</span>
                                                    </button>
                                                </div>

                                                {/* File List for Pull */}
                                                {repoFiles.length > 0 && (
                                                    <div className="mt-2 bg-black/40 rounded-lg p-2 max-h-32 overflow-y-auto border border-white/5 custom-scrollbar">
                                                        <p className="text-[9px] text-gray-500 mb-1 sticky top-0 bg-black/90 pb-1">Fetched Files:</p>
                                                        {repoFiles.map((f, i) => (
                                                            <div key={i} className="flex items-center gap-2 text-[10px] text-gray-300 py-0.5">
                                                                <FileText className="w-3 h-3 text-gray-500" />
                                                                <span className="truncate">{f.name}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        {linkedinAccounts.length === 0 ? (
                                            <div className="text-center py-6 border border-dashed border-white/20 rounded-xl bg-black/20">
                                                <Linkedin className="w-8 h-8 mx-auto text-gray-500 mb-2" />
                                                <button
                                                    onClick={handleConnectLinkedin}
                                                    className="w-full text-xs bg-[#0A66C2] text-white px-4 py-2 rounded-lg font-bold hover:bg-[#004182]"
                                                >
                                                    Connect (Simulated Demo)
                                                </button>
                                                <button
                                                    onClick={() => signIn('linkedin')}
                                                    className="w-full mt-2 text-xs bg-white/10 text-white px-4 py-2 rounded-lg font-bold hover:bg-white/20 border border-white/20"
                                                >
                                                    Connect (Real OAuth)
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {/* Account Switcher */}
                                                <div className="flex flex-col gap-2">
                                                    {linkedinAccounts.map(account => (
                                                        <div key={account.id}
                                                            onClick={() => setActiveLinkedinAccount(account)}
                                                            className={`flex items-center justify-between px-3 py-2 rounded-lg border cursor-pointer transition-all ${activeLinkedinAccount?.id === account.id ? "bg-[#0A66C2]/10 border-[#0A66C2] text-[#0A66C2]" : "bg-black/20 border-white/5 text-gray-400 hover:bg-black/40"}`}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <img src={account.avatar} className="w-5 h-5 rounded-full bg-white/10" alt="" />
                                                                <span className="text-[10px] font-bold">{account.name}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {activeLinkedinAccount?.id === account.id && <div className="w-1.5 h-1.5 rounded-full bg-[#0A66C2]"></div>}
                                                                <button onClick={(e) => handleRemoveLinkedinAccount(account.id, e)} className="p-1 hover:bg-red-500/20 rounded-full group/del">
                                                                    <X className="w-3 h-3 text-gray-500 group-hover/del:text-red-500" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <div className="mt-2 space-y-2">
                                                        <div className="flex gap-2">
                                                            <input
                                                                type="text"
                                                                placeholder="Paste Profile URL (e.g. linkedin.com/in/you)"
                                                                className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-gray-300 outline-none focus:border-neon-blue/50"
                                                                value={linkedinUrl}
                                                                onChange={(e) => setLinkedinUrl(e.target.value)}
                                                            />
                                                            <button
                                                                onClick={handleUrlConnect}
                                                                disabled={!linkedinUrl}
                                                                className="bg-[#0A66C2] text-white px-3 py-1.5 rounded-lg text-[10px] font-bold hover:bg-[#004182] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                                                            >
                                                                Connect
                                                            </button>
                                                        </div>
                                                        <p className="text-[9px] text-gray-500 text-center">
                                                            Enter your profile link to connect your agent.
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Content Engine UI */}
                                                {generatedPost && (
                                                    <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-2 animate-in fade-in slide-in-from-bottom-4">
                                                        <div className="flex justify-between items-center mb-1">
                                                            <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">AI Draft</span>
                                                            <button onClick={() => setGeneratedPost("")} className="text-gray-500 hover:text-white"><X className="w-3 h-3" /></button>
                                                        </div>
                                                        <textarea
                                                            value={generatedPost}
                                                            onChange={(e) => setGeneratedPost(e.target.value)}
                                                            className="w-full bg-black/40 rounded-lg p-2 text-xs text-gray-300 border border-white/5 focus:border-neon-blue/50 outline-none min-h-[100px]"
                                                        />
                                                        {generatedImage && (
                                                            <div className="relative group">
                                                                <img src={generatedImage} alt="AI Art" className="w-full h-32 object-cover rounded-lg border border-white/10" />
                                                                <button onClick={() => setGeneratedImage("")} className="absolute top-1 right-1 bg-black/50 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                                                    ```
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        )}
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={async () => {
                                                                    setAutomationStatus("processing");
                                                                    setStatusMessage("Posting to LinkedIn...");
                                                                    // Try Real Post if session exists, else simulate
                                                                    try {
                                                                        const res = await fetch("/api/linkedin/share", {
                                                                            method: "POST",
                                                                            body: JSON.stringify({ content: generatedPost })
                                                                        });
                                                                        if (res.ok) {
                                                                            setAutomationStatus("success");
                                                                            setStatusMessage("Posted Successfully! (Real Mode) 🚀");
                                                                            setGeneratedPost("");
                                                                        } else {
                                                                            // Fallback to simulation behavior if real post fails (e.g. no auth)
                                                                            setStatusMessage("Posted (Simulation Mode) ✅");
                                                                            setAutomationStatus("success");
                                                                            setGeneratedPost("");
                                                                        }
                                                                    } catch (e) {
                                                                        setStatusMessage("Posted (Simulation Mode) ✅");
                                                                        setAutomationStatus("success");
                                                                        setGeneratedPost("");
                                                                    }
                                                                    setTimeout(() => setAutomationStatus("idle"), 2000);
                                                                }}
                                                                className="flex-1 bg-[#0A66C2] hover:bg-[#004182] text-white py-1.5 rounded-lg text-[10px] font-bold"
                                                            >
                                                                Post Now
                                                            </button>
                                                            <button
                                                                onClick={() => setShowScheduler(!showScheduler)}
                                                                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-1.5 rounded-lg text-[10px] font-bold"
                                                            >
                                                                {showScheduler ? "Cancel" : "Schedule"}
                                                            </button>
                                                        </div>

                                                        {/* Dynamic Scheduler UI */}
                                                        {showScheduler && (
                                                            <div className="mt-2 p-2 bg-black/40 rounded-lg border border-white/10 space-y-2 animate-in fade-in zoom-in-95">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div>
                                                                        <label className="text-[9px] text-gray-500 block mb-1">Date</label>
                                                                        <input
                                                                            type="date"
                                                                            value={scheduleDate}
                                                                            onChange={(e) => setScheduleDate(e.target.value)}
                                                                            className="w-full bg-black/20 border border-white/10 rounded px-2 py-1 text-[10px] text-white outline-none focus:border-neon-blue/50"
                                                                        />
                                                                    </div>
                                                                    <div>
                                                                        <label className="text-[9px] text-gray-500 block mb-1">Time</label>
                                                                        <input
                                                                            type="time"
                                                                            value={scheduleTime}
                                                                            onChange={(e) => setScheduleTime(e.target.value)}
                                                                            className="w-full bg-black/20 border border-white/10 rounded px-2 py-1 text-[10px] text-white outline-none focus:border-neon-blue/50"
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    onClick={handleSchedulePost}
                                                                    className="w-full bg-neon-purple/20 hover:bg-neon-purple/30 text-neon-purple border border-neon-purple/30 py-1.5 rounded-lg text-[10px] font-bold transition-colors"
                                                                >
                                                                    Confirm Schedule
                                                                </button>
                                                            </div>
                                                        )}

                                                        {/* Scheduled Queue */}
                                                        {scheduledPosts.length > 0 && (
                                                            <div className="mt-3 border-t border-white/5 pt-2">
                                                                <p className="text-[9px] text-gray-500 mb-2 font-bold tracking-wider uppercase">Upcoming Posts</p>
                                                                <div className="space-y-1 max-h-24 overflow-y-auto custom-scrollbar">
                                                                    {scheduledPosts.map(post => (
                                                                        <div key={post.id} className="flex items-center gap-2 bg-black/20 p-1.5 rounded border border-white/5">
                                                                            <div className="w-1 h-full bg-yellow-500 rounded-full"></div>
                                                                            <div className="flex-1 min-w-0">
                                                                                <p className="text-[9px] text-gray-300 truncate">{post.content}</p>
                                                                                <p className="text-[8px] text-gray-500">{post.date} @ {post.time}</p>
                                                                            </div>
                                                                            <button onClick={() => setScheduledPosts(prev => prev.filter(p => p.id !== post.id))} className="text-gray-600 hover:text-red-400">
                                                                                <X className="w-3 h-3" />
                                                                            </button>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {!generatedPost && (
                                                    <button onClick={() => handleAutomationAction("generate_post")} className="w-full bg-white/5 hover:bg-white/10 p-3 rounded-xl border border-white/10 flex items-center justify-between group">
                                                        <div className="flex items-center gap-3">
                                                            <div className="bg-neon-blue/20 p-2 rounded-lg group-hover:bg-neon-blue/30 transition-colors">
                                                                <Upload className="w-4 h-4 text-neon-blue" />
                                                            </div>
                                                            <div className="text-left">
                                                                <p className="text-xs font-bold text-gray-200">Upload Image/Cert</p>
                                                                <p className="text-[9px] text-gray-500">Auto-generate professional post</p>
                                                            </div>
                                                        </div>
                                                        <Sparkles className="w-4 h-4 text-gray-600 group-hover:text-neon-blue" />
                                                    </button>
                                                )}

                                                <button onClick={() => handleAutomationAction("nano")} className="w-full bg-white/5 hover:bg-white/10 p-3 rounded-xl border border-white/10 flex items-center justify-between group">
                                                    <div className="flex items-center gap-3">
                                                        <div className="bg-yellow-500/20 p-2 rounded-lg group-hover:bg-yellow-500/30 transition-colors">
                                                            <Sparkles className="w-4 h-4 text-yellow-500" />
                                                        </div>
                                                        <div className="text-left">
                                                            <p className="text-xs font-bold text-gray-200">No Image? Use Nano Banana</p>
                                                            <p className="text-[9px] text-gray-500">AI Art Generator for posts</p>
                                                        </div>
                                                    </div>
                                                </button>

                                                <button onClick={() => handleAutomationAction("schedule")} className="w-full bg-white/5 hover:bg-white/10 p-3 rounded-xl border border-white/10 flex items-center justify-between group">
                                                    <div className="flex items-center gap-3">
                                                        <div className="bg-green-500/20 p-2 rounded-lg group-hover:bg-green-500/30 transition-colors">
                                                            <Calendar className="w-4 h-4 text-green-500" />
                                                        </div>
                                                        <div className="text-left">
                                                            <p className="text-xs font-bold text-gray-200">Schedule Post</p>
                                                            <p className="text-[9px] text-gray-500">Auto-post at optimal time</p>
                                                        </div>
                                                    </div>
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            {/* Automation Loading Overlay */}
                            {(automationStatus === "processing" || automationStatus === "error" || automationStatus === "success") && (
                                <div className="absolute inset-0 bg-black/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4 text-center">
                                    {automationStatus === "processing" && <div className="w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mb-3"></div>}
                                    {automationStatus === "success" && <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mb-3"><Plus className="w-5 h-5 text-black rotate-45 transform" /></div>} {/* Check icon hack */}
                                    {automationStatus === "error" && <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mb-3"><X className="w-5 h-5 text-white" /></div>}

                                    <p className={`text-xs font-bold ${automationStatus === "error" ? "text-red-500" : "text-yellow-500"}`}>{statusMessage}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div> {/* End Right Sidebar Column */}

                {/* Leaderboard Modal */}
                <AnimatePresence>
                    {isRankModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsRankModalOpen(false)}
                                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-2xl shadow-2xl overflow-hidden"
                            >
                                <button
                                    onClick={() => setIsRankModalOpen(false)}
                                    className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                                >
                                    <X className="w-5 h-5 text-gray-400" />
                                </button>

                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold flex items-center gap-2">
                                        <Trophy className="w-6 h-6 text-yellow-500" />
                                        Leaderboard
                                    </h2>
                                    <select
                                        className="bg-black/50 border border-white/10 rounded-lg px-3 py-1 text-sm text-white focus:outline-none focus:border-neon-blue/50"
                                        value={rankFilter}
                                        onChange={(e) => setRankFilter(e.target.value as any)}
                                    >
                                        <option>Top 3</option>
                                        <option>Top 5</option>
                                        <option>Top 10</option>
                                        <option>Top 15</option>
                                    </select>
                                </div>

                                <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                                    {filteredLeaderboard.map((student) => (
                                        <div
                                            key={student.rank}
                                            className={`flex items-center justify-between p-4 rounded-xl border ${student.name === user.name
                                                ? "bg-neon-blue/10 border-neon-blue/50"
                                                : "bg-white/5 border-white/5"
                                                }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold ${student.rank === 1 ? "bg-yellow-500 text-black" :
                                                    student.rank === 2 ? "bg-gray-300 text-black" :
                                                        student.rank === 3 ? "bg-amber-600 text-black" :
                                                            "bg-white/10 text-gray-400"
                                                    }`}>
                                                    {student.rank}
                                                </div>
                                                <div>
                                                    <h4 className={`font-bold ${student.name === user.name ? "text-neon-blue" : "text-white"}`}>
                                                        {student.name}
                                                    </h4>
                                                    <p className="text-xs text-gray-500">{student.college}</p>
                                                </div>
                                            </div>
                                            <div className="font-mono font-bold text-neon-purple">
                                                {student.score} pts
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Add Certificate Modal */}
                <AnimatePresence>
                    {isAddCertModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsAddCertModalOpen(false)}
                                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl"
                            >
                                <button
                                    onClick={() => setIsAddCertModalOpen(false)}
                                    className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                                >
                                    <X className="w-5 h-5 text-gray-400" />
                                </button>

                                <h2 className="text-2xl font-bold mb-6">Add Certificate</h2>

                                <form onSubmit={handleAddCertificate} className="space-y-4">

                                    <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-neon-blue/50 transition-colors">
                                        <input
                                            type="file"
                                            accept=".pdf,.png,.jpg,.jpeg"
                                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                            className="hidden"
                                            id="cert-upload"
                                        />
                                        <label htmlFor="cert-upload" className="cursor-pointer">
                                            <FileText className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                                            {selectedFile ? (
                                                <p className="text-neon-blue font-bold">{selectedFile.name}</p>
                                            ) : (
                                                <>
                                                    <p className="text-white font-medium mb-1">Click to upload certificate</p>
                                                    <p className="text-xs text-gray-500">PDF, PNG, JPG supported</p>
                                                </>
                                            )}
                                        </label>
                                    </div>
                                    {selectedFile && (
                                        <div className="space-y-4">
                                            <div className="bg-neon-blue/10 border border-neon-blue/30 rounded-lg p-3 text-xs text-neon-blue flex items-center gap-2">
                                                <Sparkles className="w-4 h-4" />
                                                File selected. Optional: Add details below for better AI context.
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <input
                                                    type="text"
                                                    placeholder="Certificate Title"
                                                    value={metaTitle}
                                                    onChange={e => setMetaTitle(e.target.value)}
                                                    className="bg-black/50 border border-white/10 rounded-lg p-3 text-white text-sm focus:border-neon-blue outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Issuer (e.g. Coursera)"
                                                    value={metaIssuer}
                                                    onChange={e => setMetaIssuer(e.target.value)}
                                                    className="bg-black/50 border border-white/10 rounded-lg p-3 text-white text-sm focus:border-neon-blue outline-none"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <label className="text-sm text-gray-400">Description</label>
                                                    <button
                                                        type="button"
                                                        onClick={generateDescription}
                                                        disabled={isGeneratingDesc || !metaTitle || !metaIssuer}
                                                        className="text-xs text-neon-purple flex items-center gap-1 hover:text-white transition-colors disabled:opacity-50"
                                                    >
                                                        <Sparkles className="w-3 h-3" />
                                                        {isGeneratingDesc ? "Generating..." : "Generate with AI"}
                                                    </button>
                                                </div>
                                                <textarea
                                                    value={description}
                                                    onChange={(e) => setDescription(e.target.value)}
                                                    placeholder="Describe what you learned or achieved..."
                                                    className="w-full h-24 bg-black/50 border border-white/10 rounded-lg p-3 text-white text-sm focus:border-neon-blue outline-none resize-none"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={!selectedFile || uploading}
                                        className="w-full py-3 bg-neon-blue text-black font-bold rounded-xl hover:bg-neon-cyan transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {uploading ? (
                                            <>
                                                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                                                Analyzing & Uploading...
                                            </>
                                        ) : (
                                            "Analyze & Add Certificate"
                                        )}
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Add Badge Modal */}
                <AnimatePresence>
                    {isAddBadgeModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsAddBadgeModalOpen(false)}
                                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-sm shadow-2xl"
                            >
                                <button
                                    onClick={() => setIsAddBadgeModalOpen(false)}
                                    className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                                >
                                    <X className="w-5 h-5 text-gray-400" />
                                </button>

                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <Shield className="w-6 h-6 text-pink-500" />
                                    Add New Badge
                                </h2>

                                <form onSubmit={handleAddBadge} className="space-y-4">
                                    <div>
                                        <label className="text-xs text-gray-400 mb-1 block">Badge Name</label>
                                        <input
                                            type="text"
                                            value={newBadgeName}
                                            onChange={(e) => setNewBadgeName(e.target.value)}
                                            placeholder="e.g. Bug Hunter"
                                            className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-white text-sm focus:border-pink-500 outline-none"
                                        />
                                    </div>

                                    <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-pink-500/50 transition-colors">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setBadgeFile(e.target.files?.[0] || null)}
                                            className="hidden"
                                            id="badge-upload"
                                        />
                                        <label htmlFor="badge-upload" className="cursor-pointer">
                                            {badgeFile ? (
                                                <div className="flex flex-col items-center">
                                                    <img src={URL.createObjectURL(badgeFile)} className="w-16 h-16 object-contain mb-2" />
                                                    <p className="text-pink-500 text-xs font-bold">{badgeFile.name}</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <Medal className="w-10 h-10 text-gray-500 mx-auto mb-2" />
                                                    <p className="text-white text-sm font-medium">Upload Badge Image</p>
                                                </>
                                            )}
                                        </label>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={!newBadgeName || !badgeFile}
                                        className="w-full py-3 bg-pink-600 text-white font-bold rounded-xl hover:bg-pink-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Add Badge
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
