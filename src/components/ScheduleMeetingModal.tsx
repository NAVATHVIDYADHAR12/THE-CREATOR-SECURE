import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Clock, Video, Users, Sparkles, Copy, ExternalLink, UserPlus } from "lucide-react";

interface Peer {
    id: number;
    name: string;
    image: string;
    role: string;
}

interface ScheduleMeetingModalProps {
    isOpen: boolean;
    onClose: () => void;
    peer: Peer | null;
    onMeetingEnd?: (details: any) => void;
}

export default function ScheduleMeetingModal({ isOpen, onClose, peer, onMeetingEnd }: ScheduleMeetingModalProps) {
    const [step, setStep] = useState<"details" | "success">("details");
    const [meetingStarted, setMeetingStarted] = useState(false);
    const [meetingLink, setMeetingLink] = useState("");
    const [formData, setFormData] = useState({
        date: "",
        time: "",
        ampm: "AM",
        duration: "30",
        purpose: "",
    });

    if (!peer) return null;

    const handleStartMeet = () => {
        // Generate mock meet link
        const link = `https://meet.jit.si/${peer.name.replace(/\s+/g, '')}-${Date.now()}#config.language="en"`;
        setMeetingLink(link);

        // Open in new tab immediately
        window.open(link, "_blank");

        setMeetingStarted(true);
        setStep("success");
    };

    const handleClose = () => {
        if (meetingStarted && onMeetingEnd && peer) {
            onMeetingEnd({
                title: `Meeting with ${peer.name}`,
                date: new Date().toLocaleDateString(),
                duration: `${Math.floor(Math.random() * 45) + 15}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`, // Mock duration
                size: `${Math.floor(Math.random() * 200) + 50} MB`, // Mock size
                participants: [peer.name, "You"]
            });
        }
        setStep("details"); // Reset for next time
        setMeetingStarted(false);
        onClose();
    };

    const copyLink = () => {
        navigator.clipboard.writeText(meetingLink);
        alert("Link copied!");
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl overflow-hidden"
                    >
                        {/* Background Gradients */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-neon-purple/10 rounded-full blur-[80px]" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-neon-blue/10 rounded-full blur-[80px]" />

                        <button
                            onClick={handleClose}
                            className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-10"
                        >
                            <X className="w-5 h-5 text-gray-400" />
                        </button>

                        <div className="relative z-10">
                            {step === "details" ? (
                                <>
                                    <div className="text-center mb-8">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple p-[2px] mx-auto mb-4">
                                            <img src={peer.image} alt={peer.name} className="w-full h-full rounded-full object-cover" />
                                        </div>
                                        <h2 className="text-2xl font-bold text-white mb-1">Schedule with {peer.name}</h2>
                                        <p className="text-sm text-gray-400">Collaborate, Brainstorm, or Just Chat</p>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-xs text-gray-400 ml-1">Date</label>
                                                <div className="relative">
                                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                                    <input
                                                        type="date"
                                                        className="w-full bg-black/50 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm focus:border-neon-blue outline-none"
                                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-xs text-gray-400 ml-1">Time</label>
                                                <div className="relative flex gap-2">
                                                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 z-10" />
                                                    <input
                                                        type="time"
                                                        className="flex-1 bg-black/50 border border-white/10 rounded-xl pl-10 pr-2 py-3 text-white text-sm focus:border-neon-blue outline-none"
                                                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                                    />
                                                    <select
                                                        className="bg-black/50 border border-white/10 rounded-xl px-2 py-3 text-white text-sm focus:border-neon-blue outline-none appearance-none cursor-pointer"
                                                        value={formData.ampm}
                                                        onChange={(e) => setFormData({ ...formData, ampm: e.target.value })}
                                                    >
                                                        <option value="AM">AM</option>
                                                        <option value="PM">PM</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs text-gray-400 ml-1">Purpose of Meet</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Discuss Hackathon Strategy"
                                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-neon-blue outline-none"
                                                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                                            />
                                        </div>

                                        <div className="flex items-center gap-3 bg-neon-purple/5 border border-neon-purple/20 rounded-xl p-3">
                                            <Sparkles className="w-5 h-5 text-neon-purple" />
                                            <div className="text-xs text-gray-300">
                                                <span className="font-bold text-neon-purple">AI Note Taker</span> will join automatically to record summary and action items.
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 bg-neon-blue/5 border border-neon-blue/20 rounded-xl p-3">
                                            <UserPlus className="w-5 h-5 text-neon-blue" />
                                            <div className="text-xs text-gray-300">
                                                <span className="font-bold text-neon-blue">Auto-Add to Team</span> is enabled for this session.
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleStartMeet}
                                            className="w-full py-4 bg-gradient-to-r from-neon-blue to-neon-purple text-white font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 mt-4"
                                        >
                                            <Video className="w-5 h-5" />
                                            Start Meeting Now
                                        </button>

                                        <button className="w-full py-3 bg-white/5 text-gray-400 font-bold rounded-xl hover:bg-white/10 transition-colors text-sm">
                                            Schedule for Later
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-8">
                                    <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                                        <Video className="w-10 h-10 text-green-500" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white mb-2">Meeting Started!</h2>
                                    <p className="text-gray-400 text-sm mb-6">Your meeting room is ready in a new tab.</p>

                                    <div className="bg-black/50 border border-white/10 rounded-xl p-4 flex items-center gap-3 mb-6">
                                        <p className="text-xs text-gray-500 truncate flex-1">{meetingLink}</p>
                                        <button onClick={copyLink} className="p-2 hover:bg-white/10 rounded-lg text-neon-blue">
                                            <Copy className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => window.open(meetingLink, "_blank")}
                                        className="w-full py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors flex items-center justify-center gap-2 mb-3"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                        Re-open Meeting
                                    </button>

                                    <button
                                        onClick={handleClose}
                                        className="text-gray-500 text-sm hover:text-white"
                                    >
                                        Close Window
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
