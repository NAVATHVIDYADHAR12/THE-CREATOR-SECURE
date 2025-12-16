"use client";

import { motion } from "framer-motion";
import { Calendar, MapPin, Users, ArrowRight, Sparkles } from "lucide-react";

interface EventCardProps {
    title: string;
    date: string;
    location: string;
    type: string;
    attendees: number;
    image: string;
    tags: string[];
    onAiBook?: () => void;
}

export default function EventCard({
    title,
    date,
    location,
    type,
    attendees,
    image,
    tags,
    onAiBook,
}: EventCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group relative bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-neon-blue/50 transition-all duration-300"
        >
            <div className="h-48 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 z-20">
                    <span className="px-3 py-1 text-xs font-bold bg-neon-blue text-black rounded-full uppercase tracking-wider">
                        {type}
                    </span>
                </div>
            </div>

            <div className="p-6">
                <div className="flex gap-2 mb-4 flex-wrap">
                    {tags.map((tag, idx) => (
                        <span key={idx} className="text-xs text-gray-400 bg-white/5 px-2 py-1 rounded-md border border-white/5">
                            {tag}
                        </span>
                    ))}
                </div>

                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-neon-cyan transition-colors">
                    {title}
                </h3>

                <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Calendar className="w-4 h-4 text-neon-purple" />
                        {date}
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <MapPin className="w-4 h-4 text-neon-purple" />
                        {location}
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Users className="w-4 h-4 text-neon-purple" />
                        {attendees}+ Registered
                    </div>
                </div>

                <div className="flex gap-3">
                    <button className="flex-1 py-3 bg-white/10 hover:bg-neon-blue hover:text-black text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 group-hover:shadow-[0_0_20px_rgba(0,255,255,0.3)]">
                        Register
                        <ArrowRight className="w-4 h-4" />
                    </button>
                    {onAiBook && (
                        <button
                            onClick={onAiBook}
                            className="px-4 py-3 bg-gradient-to-r from-neon-purple to-neon-pink text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 hover:scale-105 shadow-lg shadow-neon-purple/20"
                            title="Book by AI Agent"
                        >
                            <Sparkles className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
