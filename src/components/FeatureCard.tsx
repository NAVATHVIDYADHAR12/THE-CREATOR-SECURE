"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    delay?: number;
}

export default function FeatureCard({
    title,
    description,
    icon: Icon,
    delay = 0,
}: FeatureCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay }}
            className="p-6 rounded-2xl bg-black/80 border border-white/10 hover:border-neon-blue/50 hover:bg-black/90 transition-all group"
        >
            <div className="w-12 h-12 rounded-lg bg-neon-blue/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-6 h-6 text-neon-blue group-hover:text-neon-cyan" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-neon-blue transition-colors">
                {title}
            </h3>
            <p className="text-gray-400 leading-relaxed">{description}</p>
        </motion.div>
    );
}
