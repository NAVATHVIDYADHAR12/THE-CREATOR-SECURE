import React from 'react';
import Link from 'next/link';
import { Shield, Search, User, LogIn, LayoutDashboard } from 'lucide-react';

const GlobalNavbar = () => {
    return (
        <nav className="h-20 border-b border-white/5 bg-[#050508] flex items-center justify-between px-6 z-50 relative overflow-hidden">
            {/* Left: Logo & Home */}
            <div className="flex items-center gap-6">
                <Link href="/" className="flex items-center gap-2 group py-2 mt-2">
                    <img
                        src="/creator_secure_logo.png"
                        alt="CreatorSecure"
                        className="w-[167px] h-auto object-contain hover:scale-105 transition-transform duration-500 translate-y-[1px] -translate-x-[55px]"
                    />
                </Link>

                <div className="h-4 w-px bg-white/10 mx-2" />

                <div className="flex items-center gap-4 text-sm font-medium text-gray-400">
                    <Link href="/" className="hover:text-white transition-colors">Home</Link>
                    <Link href="/CreatorSecure/search" className="hover:text-white transition-colors translate-x-[32px] inline-block">Search Freelancer/Client</Link>
                    <button className="hover:text-white transition-colors text-sm ml-[35px]">DRM Settings</button>
                </div>
            </div>

            {/* Center: Role Switcher */}
            <div className="hidden md:flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/5">
                <Link
                    href="/CreatorSecure/client"
                    className="px-3 py-1.5 rounded-md text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                >
                    As Client
                </Link>
                <Link
                    href="/CreatorSecure"
                    className="px-3 py-1.5 rounded-md text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                >
                    As Developer/Creator
                </Link>
            </div>

            {/* Right: User Actions */}
            <div className="flex items-center gap-4 text-sm font-medium text-gray-400">
                <Link href="#" className="flex items-center gap-2 hover:text-white transition-colors">
                    <User className="w-4 h-4" />
                    <span className="hidden sm:inline">Profile</span>
                </Link>
                <Link href="#" className="flex items-center gap-2 hover:text-white transition-colors">
                    <LogIn className="w-4 h-4" />
                    <span className="hidden sm:inline">Login/Sign-In</span>
                </Link>
                <Link href="#" className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 text-blue-400 border border-blue-600/20 rounded-lg hover:bg-blue-600/20 transition-all">
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="hidden sm:inline">Admin Panel</span>
                </Link>
            </div>
        </nav>
    );
};

export default GlobalNavbar;
