import React, { useState } from 'react';
import { Shield, Upload, Eye, Settings, LogOut, Lock, Download, AlertTriangle, MessageSquare, ArrowLeft, History, Wallet, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import ClientDashboard from './ClientDashboard';
import AgencyAnalytics from './AgencyAnalytics';
import SecureViewer from './SecureViewer';
import GlobalNavbar from './GlobalNavbar';

interface SecureDashboardProps {
    agencyId: string;
    children?: React.ReactNode; // Content to display in the main area
    activeTab: 'studio' | 'viewer' | 'settings' | 'analytics' | 'files' | 'wallet';
    onTabChange: (tab: 'studio' | 'viewer' | 'settings' | 'analytics' | 'files' | 'wallet') => void;
    isClientMode: boolean; // Toggle for demo purposes
    onToggleMode: () => void;
}

const SecureDashboard: React.FC<SecureDashboardProps> = ({
    agencyId,
    children,
    activeTab,
    onTabChange,
    isClientMode,
    onToggleMode
}) => {
    const [showProfile, setShowProfile] = useState(false);

    // If in Client Mode, render the dedicated Client Dashboard completely
    if (isClientMode) {
        return (
            <div className="flex flex-col h-screen bg-[#0a0a0f] text-white font-sans overflow-hidden">
                <GlobalNavbar />
                {/* Client Header */}
                <header className="h-16 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-6 z-20">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-cyan-400/80 border border-cyan-500/20 px-3 py-1 rounded-lg bg-cyan-500/5">
                            LIVE SESSION
                        </span>
                    </div>

                    {/* Quick Access Navbar */}
                    <div className="flex items-center gap-1 bg-black/40 rounded-xl p-1 border border-white/5">
                        <button
                            onClick={() => { onToggleMode(); }}
                            className="px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 text-gray-400 hover:text-white hover:bg-white/5"
                        >
                            <Upload className="w-4 h-4" />
                            <span className="hidden md:inline">Watermark</span>
                        </button>
                        <button
                            className="px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 bg-purple-500/20 text-purple-400 shadow-sm"
                        >
                            <Eye className="w-4 h-4" />
                            <span className="hidden md:inline">Client View</span>
                        </button>
                        <button
                            onClick={() => { onToggleMode(); }}
                            className="px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 text-gray-400 hover:text-white hover:bg-white/5"
                        >
                            <Wallet className="w-4 h-4" />
                            <span className="hidden md:inline">Wallet</span>
                        </button>
                    </div>

                    {/* Search Bar */}
                    <div className="relative mx-4 hidden md:block w-64">
                        <input
                            type="text"
                            placeholder="Enter ID"
                            className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                        />
                        <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={onToggleMode}
                            className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                            Agency Admin
                        </button>

                        <div className="flex items-center gap-2">
                            <div className="text-right hidden md:block">
                                <div className="text-sm font-bold text-white">Client Session</div>
                                <div className="text-xs text-green-400">Encrypted</div>
                            </div>
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 border border-white/10" />
                        </div>
                    </div>
                </header>

                <ClientDashboard />
            </div>
        );
    }

    // Default: Agency Admin Layout
    return (
        <div className="flex flex-col h-screen bg-[#0a0a0a] text-white overflow-hidden font-sans selection:bg-cyan-500/30">
            <GlobalNavbar />
            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar Navigation */}
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="w-20 lg:w-64 bg-[#111] border-r border-white/5 flex flex-col justify-between p-4 z-20"
                >
                    {/* ... Sidebar Content ... */}
                    <div>
                        <div className="flex items-center gap-3 mb-8 px-8">
                            <span className="text-xs font-mono text-gray-500 tracking-widest uppercase">
                                Navigation
                            </span>
                        </div>

                        <nav className="space-y-2">
                            <button
                                onClick={() => onTabChange('studio')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'studio'
                                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Upload className="w-5 h-5" />
                                <span className="hidden lg:block font-medium">Watermark Studio</span>
                            </button>

                            <button
                                onClick={() => onTabChange('files')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'files'
                                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <History className="w-5 h-5" />
                                <span className="hidden lg:block font-medium">My Files</span>
                            </button>

                            <button
                                onClick={() => onTabChange('viewer')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'viewer'
                                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Eye className="w-5 h-5" />
                                <span className="hidden lg:block font-medium">Secure Viewer</span>
                            </button>

                            <button
                                onClick={() => onTabChange('settings')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'settings'
                                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Settings className="w-5 h-5" />
                                <span className="hidden lg:block font-medium">DRM Settings</span>
                            </button>

                            <button
                                onClick={() => onTabChange('analytics')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'analytics'
                                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <MessageSquare className="w-5 h-5" />
                                <span className="hidden lg:block font-medium">Analytics</span>
                            </button>

                            <button
                                onClick={() => onTabChange('wallet')}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'wallet'
                                    ? 'bg-green-500/10 text-green-400 border border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Wallet className="w-5 h-5" />
                                <span className="hidden lg:block font-medium">Wallet</span>
                            </button>
                        </nav>
                    </div>

                    <div className="space-y-4">
                        {/* Mode Toggle (For Demo) */}
                        <div className="p-4 bg-white/5 rounded-xl border border-white/10 hidden lg:block">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-gray-400 font-mono">VIEW MODE</span>
                                <div
                                    className={`w-10 h-5 rounded-full p-1 cursor-pointer transition-colors ${isClientMode ? 'bg-green-500' : 'bg-blue-600'}`}
                                    onClick={onToggleMode}
                                >
                                    <div className={`w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${isClientMode ? 'translate-x-5' : 'translate-x-0'}`} />
                                </div>
                            </div>
                            <div className="text-xs font-medium text-white">
                                Agency Admin
                            </div>
                        </div>

                        <Link href="/CreatorSecure/auth/signin" className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                            <LogOut className="w-5 h-5" />
                            <span className="hidden lg:block font-medium">Disconnect</span>
                        </Link>
                    </div>
                </motion.div>

                {/* Main Content Area */}
                <main className="flex-1 relative overflow-hidden flex flex-col">
                    {/* Header */}
                    <header className="h-16 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-between px-6 z-10">
                        <div className="flex items-center gap-4">
                            <h1 className="text-lg font-bold text-white">
                                {activeTab === 'studio' && 'Watermark Studio'}
                                {activeTab === 'viewer' && 'Secure Content Viewer'}
                                {activeTab === 'files' && 'My File History'}
                                {activeTab === 'settings' && 'DRM Configuration'}
                                {activeTab === 'analytics' && 'Client Insights & Summaries'}
                                {activeTab === 'wallet' && 'Wallet & Transactions'}
                            </h1>
                        </div>

                        {/* Quick Access Navbar */}
                        <div className="flex items-center gap-1 bg-black/40 rounded-xl p-1 border border-white/5">
                            <button
                                onClick={() => onTabChange('studio')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'studio'
                                    ? 'bg-cyan-500/20 text-cyan-400 shadow-sm'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Upload className="w-4 h-4" />
                                <span className="hidden md:inline">Watermark</span>
                            </button>
                            <button
                                onClick={() => onTabChange('viewer')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'viewer'
                                    ? 'bg-purple-500/20 text-purple-400 shadow-sm'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Eye className="w-4 h-4" />
                                <span className="hidden md:inline">Client View</span>
                            </button>
                            <button
                                onClick={() => onTabChange('wallet')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'wallet'
                                    ? 'bg-green-500/20 text-green-400 shadow-sm'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Wallet className="w-4 h-4" />
                                <span className="hidden md:inline">Wallet</span>
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="relative mx-4 hidden md:block w-64">
                            <input
                                type="text"
                                placeholder="Enter ID"
                                className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                            />
                            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>

                        <div className="flex items-center gap-4 relative">
                            <div className="text-right hidden md:block">
                                <div className="text-sm font-bold text-white">Agency ID: {agencyId}</div>
                                <div className="text-xs text-green-400">Connection Secure</div>
                            </div>

                            {/* Agency Profile Avatar & Popup */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowProfile(!showProfile)}
                                    className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 hover:ring-2 hover:ring-white/20 cursor-pointer transition-all"
                                />

                                {/* Profile Popup */}
                                {showProfile && (
                                    <div className="absolute right-0 top-full mt-4 w-72 bg-[#111] border border-white/10 rounded-xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10" />
                                            <div>
                                                <h3 className="font-bold text-white">Agency Admin</h3>
                                                <span className="text-xs text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">Pro License</span>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="p-3 bg-black/40 rounded-lg border border-white/5">
                                                <div className="text-xs text-gray-500 mb-1">Agency ID</div>
                                                <div className="font-mono text-sm text-cyan-400 flex items-center justify-between">
                                                    {agencyId}
                                                    <button
                                                        className="text-xs bg-white/5 hover:bg-white/10 px-2 py-1 rounded transition-colors text-white"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigator.clipboard.writeText(agencyId);
                                                            alert('Agency ID Copied!');
                                                        }}
                                                    >
                                                        Copy
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Backdrop */}
                                {showProfile && (
                                    <div className="fixed inset-0 z-40" onClick={() => setShowProfile(false)} />
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="h-full"
                            >
                                {activeTab === 'viewer' && <SecureViewer onNavigate={() => onTabChange('studio')} />}
                                {activeTab !== 'viewer' && children}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </main>

                {/* Right Sidebar (Optional - for AI/Stats) */}
                <aside className="w-80 bg-[#111] border-l border-white/5 hidden xl:flex flex-col z-20">
                    {/* AI Agent Placeholder */}
                    <div className="h-1/2 border-b border-white/5 p-6 flex flex-col">
                        <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">AI Assistant</h3>
                        {/* We can reuse the AIAgentPanel here too, but passing a prop to make it fit? Or just keep the placeholder for Agency View */}
                        <div className="flex-1 bg-black/40 rounded-xl border border-white/5 relative overflow-hidden flex items-center justify-center group">
                            <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-colors" />
                            <div className="text-center">
                                <div className="w-16 h-16 mx-auto bg-cyan-500/20 rounded-full flex items-center justify-center mb-3 animate-pulse">
                                    <Shield className="w-8 h-8 text-cyan-400" />
                                </div>
                                <p className="text-sm text-gray-400 px-4">"I can help you analyze watermarks or configure DRM."</p>
                                <p className="text-xs text-gray-600 mt-2">(Interactive in Client View)</p>
                            </div>
                        </div>
                    </div>

                    {/* Stats/Quick Info */}
                    <div className="h-1/2 p-6">
                        <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Session Stats</h3>
                        <div className="space-y-3">
                            <div className="p-3 bg-white/5 rounded-lg border border-white/5 flex justify-between items-center">
                                <span className="text-sm text-gray-400">Encryption</span>
                                <span className="text-sm font-mono text-green-400">AES-256</span>
                            </div>
                            <div className="p-3 bg-white/5 rounded-lg border border-white/5 flex justify-between items-center">
                                <span className="text-sm text-gray-400">Files Protected</span>
                                <span className="text-sm font-mono text-white">12</span>
                            </div>
                            <div className="p-3 bg-white/5 rounded-lg border border-white/5 flex justify-between items-center">
                                <span className="text-sm text-gray-400">Attempts Blocked</span>
                                <span className="text-sm font-mono text-red-400">3</span>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default SecureDashboard;
