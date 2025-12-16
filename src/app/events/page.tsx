"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import AIBot from "@/components/AIBot";
import { Search, MapPin, Plus, X, Upload, Clock, ArrowUp, ArrowDown, Bell, Sparkles, Check, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function EventsPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedRegion, setSelectedRegion] = useState("All");
    const [sortOrder, setSortOrder] = useState<"recent" | "oldest">("recent");
    const [isPostModalOpen, setIsPostModalOpen] = useState(false);

    // AI Booking State
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [selectedEventForAi, setSelectedEventForAi] = useState<any>(null);
    const [aiBookingStatus, setAiBookingStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
    const [bookingDay, setBookingDay] = useState("");
    const [bookingTime, setBookingTime] = useState("");
    const [customDate, setCustomDate] = useState("");
    const [customTime, setCustomTime] = useState("");
    const [customAmPm, setCustomAmPm] = useState("AM");
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Initial Events Data
    const [events, setEvents] = useState([
        {
            title: "Global AI Hackathon 2025",
            date: "2025-08-15",
            displayDate: "Aug 15-17, 2025",
            location: "Online / San Francisco",
            type: "Hackathon",
            attendees: 1200,
            image: "/images/hackathon.png",
            tags: ["AI", "Machine Learning", "Python"]
        },
        {
            title: "Future Tech Summit",
            date: "2025-09-05",
            displayDate: "Sep 05, 2025",
            location: "New Delhi, India",
            type: "Summit",
            attendees: 500,
            image: "/images/summit.png",
            tags: ["Tech", "Networking", "Startups"]
        },
        {
            title: "Code for Good Ideathon",
            date: "2025-10-10",
            displayDate: "Oct 10, 2025",
            location: "Bangalore, India",
            type: "Ideathon",
            attendees: 300,
            image: "/images/ideathon.png",
            tags: ["Social Impact", "Innovation"]
        },
        {
            title: "Web3 Builders Meetup",
            date: "2025-11-20",
            displayDate: "Nov 20, 2025",
            location: "Hyderabad, India",
            type: "Meetup",
            attendees: 150,
            image: "/images/meetup.png",
            tags: ["Blockchain", "Web3", "DeFi"]
        },
        {
            title: "AI Model Training Workshop",
            date: "2025-12-05",
            displayDate: "Dec 05, 2025",
            location: "Mumbai, India",
            type: "Workshop",
            attendees: 200,
            image: "/images/workshop.png",
            tags: ["AI", "Deep Learning", "Hands-on"]
        },
        {
            title: "National Coding Championship",
            date: "2026-01-15",
            displayDate: "Jan 15, 2026",
            location: "Chennai, India",
            type: "Competition",
            attendees: 1000,
            image: "/images/competition.png",
            tags: ["Competitive Programming", "Algorithms", "C++"]
        }
    ]);

    // New Event Form State
    const [newEvent, setNewEvent] = useState({
        title: "",
        date: "",
        location: "",
        type: "Hackathon",
        attendees: 0,
        image: "",
        tags: ""
    });

    const categories = ["All", "Hackathon", "Ideathon", "Summit", "Workshop", "Competition", "Meetup"];
    const regions = ["All", "National", "Regional", "International"];

    // Filter and Sort Logic
    const filteredEvents = useMemo(() => {
        return events
            .filter(event => {
                const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    event.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
                const matchesCategory = selectedCategory === "All" || event.type === selectedCategory;
                // Simple region logic for demo (can be expanded)
                const matchesRegion = selectedRegion === "All" ||
                    (selectedRegion === "International" && !event.location.includes("India")) ||
                    (selectedRegion !== "International" && event.location.includes("India"));

                return matchesSearch && matchesCategory && matchesRegion;
            })
            .sort((a, b) => {
                const dateA = new Date(a.date).getTime();
                const dateB = new Date(b.date).getTime();
                return sortOrder === "recent" ? dateA - dateB : dateB - dateA; // Recent = Closest future date first
            });
    }, [events, searchQuery, selectedCategory, selectedRegion, sortOrder]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewEvent({ ...newEvent, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePostEvent = (e: React.FormEvent) => {
        e.preventDefault();
        const formattedDate = new Date(newEvent.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        setEvents([{
            ...newEvent,
            displayDate: formattedDate,
            tags: newEvent.tags.split(",").map(tag => tag.trim()),
            attendees: Number(newEvent.attendees)
        }, ...events]);

        setIsPostModalOpen(false);
        setNewEvent({ title: "", date: "", location: "", type: "Hackathon", attendees: 0, image: "", tags: "" });
        setIsPostModalOpen(false);
        setNewEvent({ title: "", date: "", location: "", type: "Hackathon", attendees: 0, image: "", tags: "" });
    };

    const handleAiBookClick = (event: any) => {
        setSelectedEventForAi(event);
        setBookingDay("Tomorrow");
        setBookingTime("10:00 AM");
        setAiBookingStatus("idle");
        setIsAiModalOpen(true);
    };

    const confirmAiBooking = () => {
        setAiBookingStatus("processing");

        setTimeout(() => {
            const savedData = localStorage.getItem('wallet_data');
            let wallet = savedData ? JSON.parse(savedData) : { balance: 1500, transactions: [] }; // Default fallback

            if (wallet.balance >= 500) {
                // Deduct money
                wallet.balance -= 500;

                // Add Transaction
                const newTx = {
                    id: Date.now(),
                    type: "debit",
                    title: `AI Booking: ${selectedEventForAi.title}`,
                    date: "Just now",
                    amount: 500,
                    status: "Completed"
                };
                wallet.transactions = [newTx, ...wallet.transactions];

                // Save
                localStorage.setItem('wallet_data', JSON.stringify(wallet));

                setAiBookingStatus("success");
                setToastMessage(`Successfully booked ${selectedEventForAi.title}! ₹500 deducted.`);
                setTimeout(() => {
                    setIsAiModalOpen(false);
                    setToastMessage(null);
                }, 3000);
            } else {
                setAiBookingStatus("error");
            }
        }, 1500); // Simulate AI "thinking" time
    };

    return (
        <main className="min-h-screen bg-neon-dark text-white selection:bg-neon-cyan selection:text-neon-dark">
            <Navbar />
            <AIBot />

            <div className="pt-24 px-4 pb-20 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div>
                        <h1 className="text-4xl md:text-6xl font-bold mb-4">
                            Discover <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">Events</span>
                        </h1>
                        <p className="text-gray-400 max-w-xl">
                            Find hackathons, summits, and meetups. Connect with like-minded people and showcase your skills.
                        </p>
                    </div>
                    <div className="flex gap-4">
                        <Link href="/events/updates" className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors flex items-center gap-2 border border-white/10">
                            <Bell className="w-5 h-5 text-neon-cyan" />
                            Live Updates
                        </Link>
                        <button
                            onClick={() => setIsPostModalOpen(true)}
                            className="px-6 py-3 bg-neon-purple text-white font-bold rounded-xl hover:bg-neon-pink transition-colors flex items-center gap-2 shadow-lg shadow-neon-purple/20"
                        >
                            <Plus className="w-5 h-5" />
                            Post Event
                        </button>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-12 backdrop-blur-sm sticky top-24 z-30 shadow-2xl">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search events, topics, or locations..."
                                className="w-full bg-black/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-neon-blue/50 transition-colors"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300 ${selectedCategory === cat
                                        ? "bg-neon-blue text-black shadow-[0_0_15px_rgba(0,255,255,0.4)] scale-105"
                                        : "bg-white/5 text-gray-400 hover:bg-white/10"
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* Region Filter */}
                        <div className="flex items-center gap-2 min-w-[150px]">
                            <MapPin className="w-5 h-5 text-neon-purple" />
                            <select
                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50 appearance-none cursor-pointer"
                                value={selectedRegion}
                                onChange={(e) => setSelectedRegion(e.target.value)}
                            >
                                {regions.map(region => (
                                    <option key={region} value={region}>{region}</option>
                                ))}
                            </select>
                        </div>

                        {/* Sort Toggle */}
                        <button
                            onClick={() => setSortOrder(prev => prev === "recent" ? "oldest" : "recent")}
                            className="flex items-center gap-2 px-4 py-3 bg-black/50 border border-white/10 rounded-xl text-white hover:border-neon-blue/50 transition-colors min-w-[140px]"
                        >
                            <Clock className="w-5 h-5 text-neon-cyan" />
                            <span className="text-sm">{sortOrder === "recent" ? "Recent" : "Oldest"}</span>
                            {sortOrder === "recent" ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {/* Events Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AnimatePresence>
                        {filteredEvents.map((event, index) => (
                            <motion.div
                                key={event.title + index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3, delay: index * 0.05 }}
                            >
                                <EventCard
                                    {...event}
                                    date={event.displayDate} // Pass display string to card
                                    onAiBook={() => handleAiBookClick(event)}
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {filteredEvents.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-gray-400 text-lg">No events found matching your criteria.</p>
                        <button
                            onClick={() => {
                                setSearchQuery("");
                                setSelectedCategory("All");
                                setSelectedRegion("All");
                            }}
                            className="mt-4 text-neon-blue hover:underline"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>

            {/* AI Booking Modal */}
            <AnimatePresence>
                {isAiModalOpen && selectedEventForAi && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsAiModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl overflow-hidden"
                        >
                            {/* AI Background Effect */}
                            <div className="absolute -top-20 -right-20 w-64 h-64 bg-neon-purple/20 rounded-full blur-[80px]" />
                            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-neon-blue/20 rounded-full blur-[80px]" />

                            <button
                                onClick={() => setIsAiModalOpen(false)}
                                className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-10"
                            >
                                <X className="w-5 h-5 text-gray-400" />
                            </button>

                            <div className="relative z-10 text-center">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple p-[2px] mx-auto mb-6">
                                    <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                                        <Sparkles className="w-8 h-8 text-white" />
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2">AI Agent Booking</h2>
                                <p className="text-gray-400 text-sm mb-6">
                                    Let the AI schedule suitable time for <span className="text-neon-cyan font-bold">{selectedEventForAi.title}</span>.
                                </p>

                                {aiBookingStatus === 'error' ? (
                                    <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
                                        <p className="text-red-500 font-bold">Insufficient Funds!</p>
                                        <p className="text-xs text-red-400 mt-1">Please add money to your wallet.</p>
                                        <Link href="/wallet" className="inline-block mt-3 px-4 py-2 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors">
                                            Go to Wallet
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6 text-left space-y-3">
                                        <div>
                                            <label className="text-xs text-gray-500 uppercase tracking-widest pl-1">Suggested Day</label>
                                            <select
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white mt-1 focus:border-neon-blue outline-none"
                                                value={bookingDay}
                                                onChange={(e) => setBookingDay(e.target.value)}
                                            >
                                                <option>Tomorrow</option>
                                                <option>Next Weekend</option>
                                                <option>Custom Date</option>
                                            </select>
                                            {bookingDay === "Custom Date" && (
                                                <div className="relative mt-2">
                                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                                    <input
                                                        type="date"
                                                        className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-3 py-2 text-white text-sm focus:border-neon-blue outline-none"
                                                        value={customDate}
                                                        onChange={(e) => setCustomDate(e.target.value)}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <select
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white mt-1 focus:border-neon-blue outline-none"
                                                value={bookingTime}
                                                onChange={(e) => setBookingTime(e.target.value)}
                                            >
                                                <option>10:00 AM</option>
                                                <option>02:00 PM</option>
                                                <option>06:00 PM</option>
                                                <option>Custom Time</option>
                                            </select>
                                            {bookingTime === "Custom Time" && (
                                                <div className="relative mt-2 flex gap-2">
                                                    <div className="relative flex-1">
                                                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 z-10" />
                                                        <input
                                                            type="time"
                                                            className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-2 py-2 text-white text-sm focus:border-neon-blue outline-none"
                                                            value={customTime}
                                                            onChange={(e) => setCustomTime(e.target.value)}
                                                        />
                                                    </div>
                                                    <select
                                                        className="bg-black/50 border border-white/10 rounded-lg px-2 py-2 text-white text-sm focus:border-neon-blue outline-none appearance-none cursor-pointer"
                                                        value={customAmPm}
                                                        onChange={(e) => setCustomAmPm(e.target.value)}
                                                    >
                                                        <option value="AM">AM</option>
                                                        <option value="PM">PM</option>
                                                    </select>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex justify-between items-center pt-2 border-t border-white/10">
                                            <span className="text-sm text-gray-400">Booking Fee</span>
                                            <span className="font-bold text-neon-blue">₹500.00</span>
                                        </div>
                                    </div>
                                )}

                                <button
                                    onClick={confirmAiBooking}
                                    disabled={aiBookingStatus === 'processing' || aiBookingStatus === 'success' || aiBookingStatus === 'error'}
                                    className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${aiBookingStatus === 'success'
                                        ? 'bg-green-500 text-white'
                                        : aiBookingStatus === 'processing'
                                            ? 'bg-white/10 text-gray-400 cursor-wait'
                                            : 'bg-neon-purple text-white hover:bg-neon-pink shadow-lg shadow-neon-purple/20'
                                        }`}
                                >
                                    {aiBookingStatus === 'processing' ? (
                                        <>Processing...</>
                                    ) : aiBookingStatus === 'success' ? (
                                        <><Check className="w-5 h-5" /> Booked Successfully</>
                                    ) : (
                                        <>Confirm & Pay ₹500</>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Notification Toast */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-green-500/10 border border-green-500 text-green-500 px-6 py-3 rounded-full flex items-center gap-2 backdrop-blur-md font-bold shadow-xl"
                    >
                        <Check className="w-5 h-5" />
                        {toastMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Post Event Modal */}
            <AnimatePresence>
                {isPostModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsPostModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            <button
                                onClick={() => setIsPostModalOpen(false)}
                                className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-400" />
                            </button>

                            <h2 className="text-3xl font-bold mb-6">Post New Event</h2>

                            <form onSubmit={handlePostEvent} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Event Title</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                        value={newEvent.title}
                                        onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Date</label>
                                        <input
                                            required
                                            type="date"
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                            value={newEvent.date}
                                            onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Event Type</label>
                                        <select
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                            value={newEvent.type}
                                            onChange={e => setNewEvent({ ...newEvent, type: e.target.value })}
                                        >
                                            {categories.filter(c => c !== "All").map(c => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Location</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Online, New York, etc."
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                        value={newEvent.location}
                                        onChange={e => setNewEvent({ ...newEvent, location: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Tags (comma separated)</label>
                                    <input
                                        type="text"
                                        placeholder="AI, Coding, Design..."
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-blue/50"
                                        value={newEvent.tags}
                                        onChange={e => setNewEvent({ ...newEvent, tags: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Event Image</label>
                                    <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-neon-blue/50 transition-colors cursor-pointer relative">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                        />
                                        {newEvent.image ? (
                                            <img src={newEvent.image} alt="Preview" className="h-32 mx-auto rounded-lg object-cover" />
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 text-gray-400">
                                                <Upload className="w-8 h-8" />
                                                <span>Click to upload image</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-4 bg-neon-blue text-black font-bold rounded-xl hover:bg-neon-cyan transition-colors shadow-lg shadow-neon-blue/20"
                                >
                                    Post Event
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </main>
    );
}
