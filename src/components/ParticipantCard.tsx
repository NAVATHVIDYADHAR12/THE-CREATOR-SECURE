"use client";

import { motion } from "framer-motion";
import { Star, MessageSquare, Award, Video, UserPlus } from "lucide-react";

interface ParticipantCardProps {
    name: string;
    role: string;
    college: string;
    skills: string[];
    rating: number;
    projects: number;
    teammates: number;
    image: string;
    isOnline?: boolean;
    onChat?: () => void;
    onVideo?: () => void;
    onConnect?: () => void;
}

export default function ParticipantCard({
    name,
    role,
    college,
    skills,
    rating,
    projects,
    teammates,
    image,
    isOnline = false,
    onChat,
    onVideo,
    onConnect
}: ParticipantCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-neon-blue/50 transition-all group"
        >
            <div className="flex items-start justify-between mb-6">
                <div className="flex gap-4">
                    <div className="relative">
                        <img
                            src={image}
                            alt={name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-neon-blue/20 group-hover:border-neon-blue transition-colors"
                        />
                        {isOnline && (
                            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-black" />
                        )}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-neon-cyan transition-colors">
                            {name}
                        </h3>
                        <p className="text-sm text-neon-blue mb-1">{role}</p>
                        <p className="text-xs text-gray-400">{college}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-1 rounded-lg border border-yellow-500/20">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm font-bold text-yellow-500">{rating}</span>
                </div>
            </div>

            <div className="flex gap-2 mb-6 flex-wrap">
                {skills.map((skill, idx) => (
                    <span key={idx} className="text-xs text-gray-300 bg-white/10 px-2 py-1 rounded-md">
                        {skill}
                    </span>
                ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-black/30 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-white mb-1">{projects}</div>
                    <div className="text-xs text-gray-400">Projects</div>
                </div>
                <div className="bg-black/30 rounded-xl p-3 text-center">
                    <div className="text-xl font-bold text-white mb-1">{teammates}</div>
                    <div className="text-xs text-gray-400">Teammates</div>
                </div>
            </div>

            <div className="flex gap-3">
                <button
                    onClick={(e) => { e.stopPropagation(); onChat?.(); }}
                    className="flex-1 py-2 bg-neon-blue text-black rounded-xl font-bold text-sm hover:bg-neon-cyan transition-colors flex items-center justify-center gap-2"
                >
                    <MessageSquare className="w-4 h-4" />
                    Chat
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onVideo?.(); }}
                    className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-neon-purple"
                >
                    <Video className="w-5 h-5" />
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onConnect?.(); }}
                    className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-neon-cyan"
                >
                    <UserPlus className="w-5 h-5" />
                </button>
            </div>
        </motion.div>
    );
}
