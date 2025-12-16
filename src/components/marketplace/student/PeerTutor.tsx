"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Filter, Video, CheckCircle, Star, GraduationCap, X, Briefcase, MessageSquare, Clock, Send, Calendar, Trash2, User } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

// --- MOCK DATA ---

const MOCK_SUBJECT_TUTORS = [
    { id: "1", name: "Aarav Sharma", college: "IIT Delhi", degree: "B.Tech", year: "3rd Year", stream: "CSE", subjects: ["Python", "DSA"], rating: 4.8, fees: "200", bio: "Expert in Python and Algorithms." },
    { id: "2", name: "Priya Singh", college: "NIT Warangal", degree: "B.Tech", year: "4th Year", stream: "ECE", subjects: ["IoT", "Circuit Theory"], rating: 4.5, fees: "250", bio: "Love teaching IoT projects." },
    { id: "3", name: "Rohan Gupta", college: "BITS Pilani", degree: "M.Tech", year: "1st Year", stream: "Data Science", subjects: ["Maths", "Statistics"], rating: 4.9, fees: "300", bio: "Statistics wizard." },
    { id: "4", name: "Sneha Patel", college: "VIT Vellore", degree: "B.Tech", year: "2nd Year", stream: "IT", subjects: ["Web Development", "Java"], rating: 4.6, fees: "150", bio: "Java enthusiast." },
    { id: "5", name: "Vikram Malhotra", college: "SRM University", degree: "B.Tech", year: "3rd Year", stream: "CSE", subjects: ["Cybersecurity", "Networking"], rating: 4.7, fees: "220", bio: "Certified Ethical Hacker." },
];

const MOCK_SKILL_MENTORS = [
    { id: "s1", name: "Ananya Das", skill: "Power BI", experience: "2 Years", rating: 4.9, bio: "Certified Power BI analyst.", fees: "500" },
    { id: "s2", name: "Karthik Reddy", skill: "Web3", experience: "3 Years", rating: 4.8, bio: "Solidity developer & auditor.", fees: "800" },
    { id: "s3", name: "Meera Nair", skill: "Cloud Computing", experience: "4 Years", rating: 4.7, bio: "AWS Certified Solutions Architect.", fees: "600" },
    { id: "s4", name: "Arjun Verma", skill: "Blockchain", experience: "2 Years", rating: 4.6, bio: "Building dApps on Ethereum.", fees: "700" },
    { id: "s5", name: "Zara Khan", skill: "Web Development", experience: "5 Years", rating: 5.0, bio: "Full Stack Developer (MERN).", fees: "400" },
];

// --- TYPES ---
interface SubjectTutor {
    id: string;
    name: string;
    college: string;
    degree: string;
    year: string;
    stream: string;
    subjects: string[];
    rating: number;
    fees: string;
    bio: string;
}

interface SkillMentor {
    id: string;
    name: string;
    skill: string;
    experience: string;
    rating: number;
    bio: string;
    fees: string;
}

interface ChatMessage {
    id: string;
    sender: "me" | "tutor";
    text: string;
    time: string;
}

interface Booking {
    id: string;
    tutorName: string;
    subject: string;
    date: string;
    time: string;
    period: "AM" | "PM";
    status: "Confirmed" | "Cancelled";
}

interface ChatSession {
    tutorId: string;
    tutorName: string;
    lastMessage: string;
    timestamp: string;
}

export default function PeerTutor() {
    // --- STATE: Subject Tutors ---
    const [subjectTutors, setSubjectTutors] = useState<SubjectTutor[]>([]);
    const [subjectSearch, setSubjectSearch] = useState("");
    const [selectedDegrees, setSelectedDegrees] = useState<string[]>([]);
    const [selectedYears, setSelectedYears] = useState<string[]>([]);
    const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

    // --- STATE: Skill Mentors ---
    const [skillMentors, setSkillMentors] = useState<SkillMentor[]>([]);
    const [skillSearch, setSkillSearch] = useState("");
    const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

    // --- STATE: Modals & Overlay ---
    const [isJoinSubjectModalOpen, setIsJoinSubjectModalOpen] = useState(false);
    const [isJoinSkillModalOpen, setIsJoinSkillModalOpen] = useState(false);
    const [isBookModalOpen, setIsBookModalOpen] = useState(false);
    const [activeChatTutor, setActiveChatTutor] = useState<SubjectTutor | SkillMentor | null>(null);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const chatScrollRef = useRef<HTMLDivElement>(null);

    // --- STATE: JOIN FORMS ---
    const [joinSubjectForm, setJoinSubjectForm] = useState({ name: "", college: "", degree: "B.Tech", year: "1st Year", stream: "", subjects: "", fees: "", bio: "" });
    const [joinSkillForm, setJoinSkillForm] = useState({ name: "", skill: "", experience: "", fees: "", bio: "" });

    // --- STATE: BOOKINGS ---
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [activeBookingTutor, setActiveBookingTutor] = useState<SubjectTutor | SkillMentor | null>(null);
    const [bookingForm, setBookingForm] = useState({ date: "", time: "", period: "AM" as "AM" | "PM" });

    // --- STATE: CHAT HISTORY ---
    // Map tutorId -> Array of Messages
    const [allChats, setAllChats] = useState<Record<string, ChatMessage[]>>({});

    // --- INITIALIZATION ---
    useEffect(() => {
        if (typeof window !== "undefined") {
            const savedSubjectTutors = localStorage.getItem("subject_tutors");
            if (savedSubjectTutors) {
                setSubjectTutors(JSON.parse(savedSubjectTutors));
            } else {
                setSubjectTutors(MOCK_SUBJECT_TUTORS);
                localStorage.setItem("subject_tutors", JSON.stringify(MOCK_SUBJECT_TUTORS));
            }

            const savedSkillMentors = localStorage.getItem("skill_mentors");
            if (savedSkillMentors) {
                setSkillMentors(JSON.parse(savedSkillMentors));
            } else {
                setSkillMentors(MOCK_SKILL_MENTORS);
                localStorage.setItem("skill_mentors", JSON.stringify(MOCK_SKILL_MENTORS));
            }

            const savedBookings = localStorage.getItem("my_bookings");
            if (savedBookings) {
                setBookings(JSON.parse(savedBookings));
            }

            const savedChats = localStorage.getItem("peer_tutor_chats");
            if (savedChats) {
                setAllChats(JSON.parse(savedChats));
            }
        }
    }, []);

    // --- HELPERS ---
    const toggleFilter = (item: string, setFn: React.Dispatch<React.SetStateAction<string[]>>) => {
        setFn(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
    };

    // --- ACTIONS ---
    const handleJoinSubjectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newTutor: SubjectTutor = {
            id: Date.now().toString(),
            name: joinSubjectForm.name,
            college: joinSubjectForm.college,
            degree: joinSubjectForm.degree,
            year: joinSubjectForm.year,
            stream: joinSubjectForm.stream,
            subjects: joinSubjectForm.subjects.split(",").map(s => s.trim()),
            rating: 5.0,
            fees: joinSubjectForm.fees,
            bio: joinSubjectForm.bio,
        };
        const updated = [newTutor, ...subjectTutors];
        setSubjectTutors(updated);
        localStorage.setItem("subject_tutors", JSON.stringify(updated));
        setIsJoinSubjectModalOpen(false);
        setJoinSubjectForm({ name: "", college: "", degree: "B.Tech", year: "1st Year", stream: "", subjects: "", fees: "", bio: "" });
        alert("Registration Successful! You are now listed as a Subject Tutor.");
    };

    const handleJoinSkillSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newMentor: SkillMentor = {
            id: Date.now().toString(),
            name: joinSkillForm.name,
            skill: joinSkillForm.skill,
            experience: joinSkillForm.experience,
            rating: 5.0,
            bio: joinSkillForm.bio,
            fees: joinSkillForm.fees
        };
        const updated = [newMentor, ...skillMentors];
        setSkillMentors(updated);
        localStorage.setItem("skill_mentors", JSON.stringify(updated));
        setIsJoinSkillModalOpen(false);
        setJoinSkillForm({ name: "", skill: "", experience: "", fees: "", bio: "" });
        alert("Registration Successful! You are now listed as a Skill Mentor.");
    };

    const openBooking = (tutor: SubjectTutor | SkillMentor) => {
        setActiveBookingTutor(tutor);
        setIsBookModalOpen(true);
    };

    const handleBookSession = (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeBookingTutor) return;

        const subject = 'subjects' in activeBookingTutor ? activeBookingTutor.subjects[0] : activeBookingTutor.skill;

        const newBooking: Booking = {
            id: Date.now().toString(),
            tutorName: activeBookingTutor.name,
            subject: subject,
            date: bookingForm.date,
            time: bookingForm.time,
            period: bookingForm.period,
            status: "Confirmed"
        };

        const updatedBookings = [newBooking, ...bookings];
        setBookings(updatedBookings);
        localStorage.setItem("my_bookings", JSON.stringify(updatedBookings));

        setIsBookModalOpen(false);
        setBookingForm({ date: "", time: "", period: "AM" });
        alert("Session Booked Successfully!");
        document.getElementById('my-bookings')?.scrollIntoView({ behavior: 'smooth' });
    };

    const cancelBooking = (id: string) => {
        const updatedBookings = bookings.filter(b => b.id !== id);
        setBookings(updatedBookings);
        localStorage.setItem("my_bookings", JSON.stringify(updatedBookings));
    };

    // --- FILTER LOGIC ---
    const filteredSubjectTutors = subjectTutors.filter(tutor => {
        const matchesSearch = tutor.name.toLowerCase().includes(subjectSearch.toLowerCase()) ||
            tutor.subjects.some(s => s.toLowerCase().includes(subjectSearch.toLowerCase()));
        const matchesDegree = selectedDegrees.length === 0 || selectedDegrees.includes(tutor.degree);
        const matchesYear = selectedYears.length === 0 || selectedYears.includes(tutor.year);
        const matchesSubjectCheckbox = selectedSubjects.length === 0 || tutor.subjects.some(s => selectedSubjects.includes(s));
        return matchesSearch && matchesDegree && matchesYear && matchesSubjectCheckbox;
    });

    const filteredSkillMentors = skillMentors.filter(mentor => {
        const matchesSearch = mentor.name.toLowerCase().includes(skillSearch.toLowerCase()) ||
            mentor.skill.toLowerCase().includes(skillSearch.toLowerCase());
        const matchesSkillCheckbox = selectedSkills.length === 0 || selectedSkills.includes(mentor.skill);
        return matchesSearch && matchesSkillCheckbox;
    });

    // --- CHAT LOGIC ---
    const openChat = (tutor: SubjectTutor | SkillMentor) => {
        setActiveChatTutor(tutor);
        // Load existing messages or start new
        const existingMessages = allChats[tutor.id];
        if (existingMessages && existingMessages.length > 0) {
            setChatMessages(existingMessages);
        } else {
            setChatMessages([{
                id: "1",
                sender: "tutor",
                text: `Hi! I see you're interested in my tutoring services. How can I help you today?`,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChatTutor) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            sender: "me",
            text: newMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const updatedMessages = [...chatMessages, userMsg];
        setChatMessages(updatedMessages);

        // Update Persistent Storage
        const updatedAllChats = { ...allChats, [activeChatTutor.id]: updatedMessages };
        setAllChats(updatedAllChats);
        localStorage.setItem("peer_tutor_chats", JSON.stringify(updatedAllChats));

        setNewMessage("");

        // Mock Reply
        setTimeout(() => {
            const replyMsg: ChatMessage = {
                id: Date.now().toString(),
                sender: "tutor",
                text: "Got it! Feel free to book a session whenever you are ready.",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            const withReply = [...updatedMessages, replyMsg];
            setChatMessages(withReply);

            const withReplyAllChats = { ...allChats, [activeChatTutor.id]: withReply };
            setAllChats(withReplyAllChats);
            localStorage.setItem("peer_tutor_chats", JSON.stringify(withReplyAllChats));
        }, 1500);
    };

    // Calculate Recent Chats List
    const recentChats: ChatSession[] = Object.entries(allChats).map(([tutorId, msgs]) => {
        // Find tutor details

        const tutor = [...subjectTutors, ...skillMentors].find(t => t.id === tutorId);
        const lastMsg = msgs[msgs.length - 1];
        if (!tutor || !lastMsg) return null;

        return {
            tutorId,
            tutorName: tutor.name,
            lastMessage: lastMsg.text,
            timestamp: lastMsg.time
        };
    }).filter(c => c !== null) as ChatSession[];


    return (
        <div className="space-y-12 relative">

            {/* Header Description */}
            <div className="text-center py-10 bg-white/5 rounded-2xl border border-white/10">
                <Video className="w-16 h-16 mx-auto text-red-400 mb-4" />
                <h3 className="text-3xl font-bold text-white mb-2">Peer-to-Peer Tutoring</h3>
                <p className="text-gray-400 max-w-lg mx-auto mb-6">
                    Connect via Zoom-like interface for doubt solving and hourly tuition.
                    Find subject experts or skill mentors.
                </p>
                <div className="flex gap-4 justify-center">
                    <button className="px-6 py-3 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600 transition" onClick={() => document.getElementById('subject-tutors')?.scrollIntoView({ behavior: 'smooth' })}>
                        Find Subject Tutors
                    </button>
                    <button className="px-6 py-3 bg-white/10 text-white rounded-lg font-bold border border-white/20 hover:bg-white/20 transition" onClick={() => document.getElementById('skill-mentors')?.scrollIntoView({ behavior: 'smooth' })}>
                        Find Skill Mentors
                    </button>
                    {(bookings.length > 0 || recentChats.length > 0) &&
                        <button className="px-6 py-3 bg-purple-500 text-white rounded-lg font-bold hover:bg-purple-600 transition" onClick={() => document.getElementById('my-activity')?.scrollIntoView({ behavior: 'smooth' })}>
                            My Activity
                        </button>
                    }
                </div>
            </div>

            {/* --- MY ACTIVITY (BOOKINGS & CHATS) --- */}
            {(bookings.length > 0 || recentChats.length > 0) && (
                <div id="my-activity" className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* My Bookings */}
                    {bookings.length > 0 && (
                        <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-6">
                                <Calendar className="text-purple-400" /> My Bookings
                            </h2>
                            <div className="space-y-4">
                                {bookings.map(booking => (
                                    <div key={booking.id} className="bg-black/50 border border-white/10 p-4 rounded-xl flex justify-between items-center group hover:border-purple-400 transition">
                                        <div>
                                            <h4 className="font-bold text-white">{booking.tutorName}</h4>
                                            <p className="text-sm text-gray-400">{booking.subject}</p>
                                            <div className="flex items-center gap-2 text-xs text-neon-blue mt-2">
                                                <Calendar size={12} /> {booking.date}
                                                <Clock size={12} className="ml-2" /> {booking.time} {booking.period}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => cancelBooking(booking.id)}
                                            className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition"
                                            title="Cancel Booking"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recent Chats */}
                    {recentChats.length > 0 && (
                        <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-6">
                                <MessageSquare className="text-green-400" /> Recent Chats
                            </h2>
                            <div className="space-y-4">
                                {recentChats.map(chat => (
                                    <div
                                        key={chat.tutorId}
                                        className="bg-black/50 border border-white/10 p-4 rounded-xl flex justify-between items-center group hover:border-green-400 transition cursor-pointer"
                                        onClick={() => {
                                            const tutor = [...subjectTutors, ...skillMentors].find(t => t.id === chat.tutorId);
                                            if (tutor) openChat(tutor);
                                        }}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                                                <User size={20} className="text-gray-400" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white">{chat.tutorName}</h4>
                                                <p className="text-sm text-gray-400 line-clamp-1 max-w-[200px]">{chat.lastMessage}</p>
                                            </div>
                                        </div>
                                        <span className="text-xs text-gray-500">{chat.timestamp}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* --- SECTION 1: SUBJECT TUTORS --- */}
            <div id="subject-tutors" className="space-y-6">
                <div className="flex justify-between items-end border-b border-white/10 pb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                            <GraduationCap className="text-neon-blue" /> Subject Tutors
                        </h2>
                        <p className="text-gray-400 text-sm mt-1">Academics, Core Subjects, and Engineering</p>
                    </div>
                    <button
                        onClick={() => setIsJoinSubjectModalOpen(true)}
                        className="px-4 py-2 bg-neon-blue text-black font-bold rounded-lg text-sm hover:bg-blue-400 transition"
                    >
                        Join as Subject Tutor
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1 bg-white/5 p-6 rounded-xl border border-white/10 h-fit">
                        <h4 className="font-bold text-white mb-4 flex items-center gap-2"><Filter size={16} /> Filters</h4>

                        {/* Degree */}
                        <div className="mb-6">
                            <h5 className="text-sm font-bold text-gray-400 mb-2">Degree</h5>
                            {["B.Tech", "M.Tech", "B.Sc"].map(d => (
                                <label key={d} className="flex items-center gap-2 mb-2 cursor-pointer">
                                    <input type="checkbox" checked={selectedDegrees.includes(d)} onChange={() => toggleFilter(d, setSelectedDegrees)} className="rounded bg-black border-gray-600" />
                                    <span className="text-sm text-gray-300">{d}</span>
                                </label>
                            ))}
                        </div>

                        {/* Year */}
                        <div className="mb-6">
                            <h5 className="text-sm font-bold text-gray-400 mb-2">Year</h5>
                            {["1st Year", "2nd Year", "3rd Year", "4th Year"].map(y => (
                                <label key={y} className="flex items-center gap-2 mb-2 cursor-pointer">
                                    <input type="checkbox" checked={selectedYears.includes(y)} onChange={() => toggleFilter(y, setSelectedYears)} className="rounded bg-black border-gray-600" />
                                    <span className="text-sm text-gray-300">{y}</span>
                                </label>
                            ))}
                        </div>

                        {/* Subjects Checkboxes (Common) */}
                        <div>
                            <h5 className="text-sm font-bold text-gray-400 mb-2">Subjects</h5>
                            {["Maths", "Physics", "Computer Science", "IoT", "Cybersecurity", "Python"].map(s => (
                                <label key={s} className="flex items-center gap-2 mb-2 cursor-pointer">
                                    <input type="checkbox" checked={selectedSubjects.includes(s)} onChange={() => toggleFilter(s, setSelectedSubjects)} className="rounded bg-black border-gray-600" />
                                    <span className="text-sm text-gray-300">{s}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Results Grid */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Search Bar */}
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="text"
                                value={subjectSearch}
                                onChange={(e) => setSubjectSearch(e.target.value)}
                                placeholder="Search by Name or Subject (e.g. 'Python')..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white outline-none focus:border-neon-blue transition"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredSubjectTutors.map(tutor => (
                                <div key={tutor.id} className="bg-zinc-900 border border-white/10 p-5 rounded-xl hover:border-neon-blue/50 transition group flex flex-col h-full">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h4 className="font-bold text-white text-lg">{tutor.name}</h4>
                                            <p className="text-xs text-gray-400">{tutor.college} • {tutor.year}</p>
                                        </div>
                                        <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold bg-yellow-400/10 px-2 py-1 rounded">
                                            <Star size={10} fill="currentColor" /> {tutor.rating}
                                        </div>
                                    </div>
                                    <div className="mb-3 flex-1">
                                        <div className="flex flex-wrap gap-2 mb-2">
                                            {tutor.subjects.map(s => (
                                                <span key={s} className="text-[10px] bg-white/5 px-2 py-1 rounded text-neon-blue border border-neon-blue/20">{s}</span>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500 line-clamp-2 italic">"{tutor.bio}"</p>
                                    </div>
                                    <div className="mt-2 pt-3 border-t border-white/10 flex items-center justify-between text-sm mb-3">
                                        <span className="text-gray-400">Rate:</span>
                                        <span className="font-bold text-white">₹{tutor.fees}/hr</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => openChat(tutor)}
                                            className="w-full py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-bold rounded-lg transition border border-white/10 flex items-center justify-center gap-2"
                                        >
                                            <MessageSquare size={14} /> Chat
                                        </button>
                                        <button
                                            onClick={() => openBooking(tutor)}
                                            className="w-full py-2 bg-neon-blue text-black hover:bg-blue-400 text-sm font-bold rounded-lg transition flex items-center justify-center gap-2"
                                        >
                                            <Clock size={14} /> Book
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {filteredSubjectTutors.length === 0 && <p className="text-gray-500 col-span-full text-center py-10">No subject tutors found.</p>}
                        </div>
                    </div>
                </div>
            </div>


            {/* --- SECTION 2: SKILL MENTORS --- */}
            <div id="skill-mentors" className="space-y-6">
                <div className="flex justify-between items-end border-b border-white/10 pb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                            <Briefcase className="text-neon-purple" /> Skill Mentors
                        </h2>
                        <p className="text-gray-400 text-sm mt-1">Professional Skills, Development, and Tools</p>
                    </div>
                    <button
                        onClick={() => setIsJoinSkillModalOpen(true)}
                        className="px-4 py-2 bg-neon-purple text-white font-bold rounded-lg text-sm hover:bg-purple-600 transition"
                    >
                        Join as Skill Mentor
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1 bg-white/5 p-6 rounded-xl border border-white/10 h-fit">
                        <h4 className="font-bold text-white mb-4 flex items-center gap-2"><Filter size={16} /> Filters</h4>

                        {/* Skills Checkboxes */}
                        <div className="mb-6">
                            <h5 className="text-sm font-bold text-gray-400 mb-2">Skills</h5>
                            {["Power BI", "Web Development", "Cybersecurity", "Blockchain", "Web3", "Cloud Computing"].map(s => (
                                <label key={s} className="flex items-center gap-2 mb-2 cursor-pointer">
                                    <input type="checkbox" checked={selectedSkills.includes(s)} onChange={() => toggleFilter(s, setSelectedSkills)} className="rounded bg-black border-gray-600" />
                                    <span className="text-sm text-gray-300">{s}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Results Grid */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Search Bar */}
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="text"
                                value={skillSearch}
                                onChange={(e) => setSkillSearch(e.target.value)}
                                placeholder="Search by Name or Skill (e.g. 'Power BI')..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white outline-none focus:border-neon-purple transition"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredSkillMentors.map(mentor => (
                                <div key={mentor.id} className="bg-zinc-900 border border-white/10 p-5 rounded-xl hover:border-neon-purple/50 transition group flex flex-col h-full">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h4 className="font-bold text-white text-lg">{mentor.name}</h4>
                                            <p className="text-xs text-gray-400">{mentor.experience} Experience</p>
                                        </div>
                                        <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold bg-yellow-400/10 px-2 py-1 rounded">
                                            <Star size={10} fill="currentColor" /> {mentor.rating}
                                        </div>
                                    </div>
                                    <div className="mb-3 flex-1">
                                        <span className="text-sm font-bold text-neon-purple">{mentor.skill}</span>
                                        <p className="text-xs text-gray-500 line-clamp-2 mt-1 italic">"{mentor.bio}"</p>
                                    </div>
                                    <div className="mt-2 pt-3 border-t border-white/10 flex items-center justify-between text-sm mb-3">
                                        <span className="text-gray-400">Rate:</span>
                                        <span className="font-bold text-white">₹{mentor.fees}/hr</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => openChat(mentor)}
                                            className="w-full py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-bold rounded-lg transition border border-white/10 flex items-center justify-center gap-2"
                                        >
                                            <MessageSquare size={14} /> Chat
                                        </button>
                                        <button
                                            onClick={() => openBooking(mentor)}
                                            className="w-full py-2 bg-neon-purple text-white hover:bg-purple-600 text-sm font-bold rounded-lg transition flex items-center justify-center gap-2"
                                        >
                                            <Clock size={14} /> Book
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {filteredSkillMentors.length === 0 && <p className="text-gray-500 col-span-full text-center py-10">No skill mentors found.</p>}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MODALS --- */}

            {/* JOIN SUBJECT TUTOR MODAL */}
            <AnimatePresence>
                {isJoinSubjectModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-[#0f0f0f] border border-white/10 w-full max-w-lg rounded-2xl p-6 relative">
                            <button onClick={() => setIsJoinSubjectModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
                            <h3 className="text-2xl font-bold text-white mb-6">Join as Subject Tutor</h3>
                            <form onSubmit={handleJoinSubjectSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <input required placeholder="Full Name" value={joinSubjectForm.name} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, name: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                    <input required placeholder="College Name" value={joinSubjectForm.college} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, college: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <select value={joinSubjectForm.degree} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, degree: e.target.value })} className="bg-zinc-900 border border-white/10 p-3 rounded-lg text-white w-full">
                                        <option>B.Tech</option><option>M.Tech</option><option>B.Sc</option>
                                    </select>
                                    <select value={joinSubjectForm.year} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, year: e.target.value })} className="bg-zinc-900 border border-white/10 p-3 rounded-lg text-white w-full">
                                        <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
                                    </select>
                                </div>
                                <input required placeholder="Stream (e.g. CSE, ECE)" value={joinSubjectForm.stream} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, stream: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                <input required placeholder="Subjects (comma separated, e.g. Maths, IoT)" value={joinSubjectForm.subjects} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, subjects: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                <input required type="number" placeholder="Fees per Hour (₹)" value={joinSubjectForm.fees} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, fees: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                <textarea required placeholder="Brief Bio / Expertise" value={joinSubjectForm.bio} onChange={e => setJoinSubjectForm({ ...joinSubjectForm, bio: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full h-24" />
                                <button type="submit" className="w-full bg-neon-blue text-black font-bold py-3 rounded-lg hover:bg-blue-400">Register as Tutor</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* JOIN SKILL MENTOR MODAL */}
            <AnimatePresence>
                {isJoinSkillModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-[#0f0f0f] border border-white/10 w-full max-w-lg rounded-2xl p-6 relative">
                            <button onClick={() => setIsJoinSkillModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
                            <h3 className="text-2xl font-bold text-white mb-6">Join as Skill Mentor</h3>
                            <form onSubmit={handleJoinSkillSubmit} className="space-y-4">
                                <input required placeholder="Full Name" value={joinSkillForm.name} onChange={e => setJoinSkillForm({ ...joinSkillForm, name: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                <div className="grid grid-cols-2 gap-4">
                                    <input required placeholder="Skill (e.g. Web3, Power BI)" value={joinSkillForm.skill} onChange={e => setJoinSkillForm({ ...joinSkillForm, skill: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                    <input required placeholder="Experience (e.g. 2 Years)" value={joinSkillForm.experience} onChange={e => setJoinSkillForm({ ...joinSkillForm, experience: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                </div>
                                <input required type="number" placeholder="Fees per Hour (₹)" value={joinSkillForm.fees} onChange={e => setJoinSkillForm({ ...joinSkillForm, fees: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                <textarea required placeholder="Brief Bio / Professional Background" value={joinSkillForm.bio} onChange={e => setJoinSkillForm({ ...joinSkillForm, bio: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full h-24" />
                                <button type="submit" className="w-full bg-neon-purple text-white font-bold py-3 rounded-lg hover:bg-purple-600">Register as Mentor</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* BOOK SESSION MODAL */}
            <AnimatePresence>
                {isBookModalOpen && activeBookingTutor && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-[#0f0f0f] border border-white/10 w-full max-w-sm rounded-2xl p-6 relative">
                            <button onClick={() => setIsBookModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X size={24} /></button>
                            <h3 className="text-xl font-bold text-white mb-1">Book Session</h3>
                            <p className="text-neon-blue font-bold mb-4">{activeBookingTutor.name}</p>
                            <form onSubmit={handleBookSession} className="space-y-4">
                                <div>
                                    <label className="text-gray-400 text-xs mb-1 block">Date</label>
                                    <input required type="date" value={bookingForm.date} onChange={e => setBookingForm({ ...bookingForm, date: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-gray-400 text-xs mb-1 block">Time</label>
                                        <input required type="time" value={bookingForm.time} onChange={e => setBookingForm({ ...bookingForm, time: e.target.value })} className="bg-white/5 border border-white/10 p-3 rounded-lg text-white w-full" />
                                    </div>
                                    <div>
                                        <label className="text-gray-400 text-xs mb-1 block">Period</label>
                                        <select value={bookingForm.period} onChange={e => setBookingForm({ ...bookingForm, period: e.target.value as "AM" | "PM" })} className="bg-zinc-900 border border-white/10 p-3 rounded-lg text-white w-full">
                                            <option>AM</option>
                                            <option>PM</option>
                                        </select>
                                    </div>
                                </div>
                                <button type="submit" className="w-full bg-green-500 text-black font-bold py-3 rounded-lg hover:bg-green-600">Confirm Booking</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* CHAT OVERLAY */}
            <AnimatePresence>
                {activeChatTutor && (
                    <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="fixed bottom-0 right-4 w-96 bg-[#0f0f0f] border border-white/10 rounded-t-2xl shadow-2xl z-50 flex flex-col h-[500px]">
                        <div className="p-4 bg-zinc-900 border-b border-white/10 rounded-t-2xl flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                    <User size={16} className="text-white" />
                                </div>
                                <h4 className="font-bold text-white">{activeChatTutor.name}</h4>
                            </div>
                            <button onClick={() => setActiveChatTutor(null)}><X size={20} className="text-gray-400" /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/50" ref={chatScrollRef}>
                            {chatMessages.map(msg => (
                                <div key={msg.id} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[80%] p-3 rounded-xl text-sm ${msg.sender === "me" ? "bg-neon-blue text-black" : "bg-white/10 text-white"}`}>
                                        {msg.text}
                                        <p className="text-[10px] opacity-50 text-right mt-1">{msg.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleSendMessage} className="p-3 bg-zinc-900 border-t border-white/10 flex gap-2">
                            <input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Type a message..." className="flex-1 bg-black border border-white/10 rounded-full py-2 px-4 text-white text-sm outline-none focus:border-neon-blue" />
                            <button type="submit" className="p-2 bg-neon-blue text-black rounded-full hover:bg-blue-400"><Send size={16} /></button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
