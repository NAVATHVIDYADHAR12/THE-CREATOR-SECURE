"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, User, Shield, LogOut, Plane, Landmark } from "lucide-react";


import { motion, AnimatePresence } from "framer-motion";
import ServiceProvidersModal from "@/components/ServiceProvidersModal";

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isServicesOpen, setIsServicesOpen] = useState(false);

    return (
        <nav className="w-full py-6 px-8 flex justify-between items-center backdrop-blur-md bg-black/30 fixed top-0 z-50 border-b border-white/10">
            <Link href="/" className="text-2xl font-bold text-neon-cyan tracking-tighter">
                CS.Edu
            </Link>
            <div className="hidden md:flex gap-8 text-sm font-medium text-gray-300">
                <Link href="/" className="hover:text-neon-cyan transition-colors">Home</Link>
                <Link href="/events" className="hover:text-neon-cyan transition-colors">Events</Link>
                <Link href="/events/find-team" className="hover:text-neon-cyan transition-colors">Find Team</Link>
                <Link href="/events/networking" className="hover:text-neon-cyan transition-colors">Networking</Link>
                <Link href="/wallet" className="hover:text-neon-cyan transition-colors">Wallet</Link>
                <button onClick={() => setIsServicesOpen(true)} className="hover:text-neon-cyan transition-colors flex items-center gap-1">
                    <Plane size={16} /> Travel
                </button>
                <Link href="/CreatorSecure/profile" className="hover:text-neon-cyan transition-colors text-neon-purple font-bold">Profile</Link>
            </div>

            <div className="flex items-center gap-4">
                <Link href="/meetup-marketplace" target="_blank" className="hidden lg:flex relative px-4 py-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-400 text-black text-xs font-bold rounded-sm overflow-hidden group hover:scale-105 transition-transform duration-300 shadow-[0_0_15px_rgba(255,215,0,0.5)] hover:shadow-[0_0_25px_rgba(255,215,0,0.8)]">
                    <span className="absolute inset-0 bg-white/30 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></span>
                    Meet-up Market place
                </Link>

                <div className="hidden md:flex gap-4">
                    <Link href="/CreatorSecure/auth/signin">
                        <button className="px-4 py-2 text-sm font-medium text-white hover:text-neon-cyan transition-colors">
                            Login
                        </button>
                    </Link>
                    <Link href="/CreatorSecure/auth/signup">
                        <button className="px-4 py-2 text-sm font-medium bg-white/10 rounded-md hover:bg-white/20 transition-colors border border-white/10">
                            Sign Up
                        </button>
                    </Link>
                </div>

                {/* Mobile/Menu Dropdown Trigger */}
                <div className="relative">
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="p-2 text-white hover:text-neon-cyan transition-colors"
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>

                    <AnimatePresence>
                        {isMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 top-full mt-4 w-56 p-2 bg-black/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl flex flex-col gap-1 z-50 overflow-hidden"
                            >
                                <div className="md:hidden flex flex-col gap-1 border-b border-white/10 pb-2 mb-2">
                                    <Link href="/" onClick={() => setIsMenuOpen(false)} className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg">Home</Link>
                                    <Link href="/events" onClick={() => setIsMenuOpen(false)} className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg">Events</Link>
                                </div>

                                <Link
                                    href="/CreatorSecure/admin"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-300 hover:text-neon-purple hover:bg-white/5 rounded-lg flex items-center gap-2 group"
                                >
                                    <Shield size={16} className="text-neon-purple group-hover:text-neon-pink transition-colors" />
                                    Admin Panel
                                </Link>

                                <Link
                                    href="/CreatorSecure/profile"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg flex items-center gap-2"
                                >
                                    <User size={16} />
                                    Profile
                                </Link>

                                <button
                                    onClick={() => { setIsServicesOpen(true); setIsMenuOpen(false); }}
                                    className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg flex items-center gap-2"
                                >
                                    <Plane size={16} />
                                    Travel & Services
                                </button>

                                <Link
                                    href="http://localhost:5173"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setIsMenuOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg flex items-center gap-2"
                                >
                                    <Landmark size={16} />
                                    Government Benefits & policies update
                                </Link>

                                <div className="border-t border-white/10 mt-2 pt-2">
                                    <button className="w-full text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg flex items-center gap-2 transition-colors">
                                        <LogOut size={16} />
                                        Log Out
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
            <ServiceProvidersModal isOpen={isServicesOpen} onClose={() => setIsServicesOpen(false)} />
        </nav>
    );
}
