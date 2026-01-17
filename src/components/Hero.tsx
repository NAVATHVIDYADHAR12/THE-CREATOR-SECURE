"use client";

import { motion } from "framer-motion";

export default function Hero() {
    return (
        <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden py-20">
            {/* Background Effects */}
            <div className="absolute inset-0 w-full h-full bg-neon-dark">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-neon-purple/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-neon-blue/10 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <h2 className="text-neon-cyan font-mono text-lg mb-1 mt-3 tracking-widest uppercase">
                        Welcome to the Future
                    </h2>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-6xl md:text-8xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-blue via-white to-neon-purple leading-tight"
                >
                    ConnectSphere
                    <br />
                    <span className="text-4xl md:text-6xl text-white/80">
                        Ecosystem
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="mt-8 text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed"
                >
                    The ultimate AI-powered platform for student innovation, mentorship, and
                    seamless event management.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="mt-10 flex flex-col sm:flex-row gap-6 justify-center"
                >
                    <button className="px-8 py-4 rounded-full bg-neon-blue text-black font-bold text-lg hover:bg-neon-cyan hover:scale-105 transition-all shadow-[0_0_30px_rgba(0,243,255,0.4)]">
                        Join the Revolution
                    </button>
                    <button className="px-8 py-4 rounded-full border border-white/20 text-white font-bold text-lg hover:bg-white/10 hover:border-neon-purple transition-all backdrop-blur-sm">
                        Explore Features
                    </button>
                </motion.div>
            </div>
        </section>
    );
}
