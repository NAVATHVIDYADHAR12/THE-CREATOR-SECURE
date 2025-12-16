import React from "react";
import { Play, Clock, MoreVertical, Share2 } from "lucide-react";
import { motion } from "framer-motion";

export default function DiscussionClips() {
    const clips = [
        { id: 1, title: "Brainstorming AI Features", participants: ["David Kim", "Priya Patel"], duration: "05:23", date: "2 hours ago", image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=300" },
        { id: 2, title: "Design System Review", participants: ["Emma Watson"], duration: "12:45", date: "Yesterday", image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=300" },
        { id: 3, title: "Hackathon Pitch Practice", participants: ["Rahul Sharma", "Sophia Lee"], duration: "03:10", date: "2 days ago", image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=300" },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clips.map((clip, idx) => (
                <motion.div
                    key={clip.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-neon-blue/50 transition-all group"
                >
                    <div className="relative h-48 bg-black">
                        <img src={clip.image} alt={clip.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <button className="w-12 h-12 bg-neon-blue/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-neon-blue/50 group-hover:scale-110 transition-transform text-white">
                                <Play className="w-5 h-5 fill-white" />
                            </button>
                        </div>
                        <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded-md text-xs font-mono text-white">
                            {clip.duration}
                        </div>
                    </div>

                    <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-white text-lg leading-tight">{clip.title}</h3>
                            <button className="text-gray-400 hover:text-white">
                                <MoreVertical className="w-4 h-4" />
                            </button>
                        </div>

                        <p className="text-xs text-gray-400 mb-4">with <span className="text-neon-cyan">{clip.participants.join(", ")}</span></p>

                        <div className="flex items-center justify-between text-xs text-gray-500 border-t border-white/5 pt-3">
                            <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {clip.date}
                            </div>
                            <button className="flex items-center gap-1 hover:text-white transition-colors">
                                <Share2 className="w-3 h-3" />
                                Share Clip
                            </button>
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
