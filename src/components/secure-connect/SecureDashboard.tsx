import React, { useState } from 'react';
import { Shield, Upload, Eye, Settings, LogOut, Lock, Download, AlertTriangle, MessageSquare, ArrowLeft, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import ClientDashboard from './ClientDashboard';
import AgencyAnalytics from './AgencyAnalytics';
import SecureViewer from './SecureViewer';

interface SecureDashboardProps {
    agencyId: string;
    children?: React.ReactNode; // Content to display in the main area
    activeTab: 'studio' | 'viewer' | 'settings' | 'analytics' | 'files';
    onTabChange: (tab: 'studio' | 'viewer' | 'settings' | 'analytics' | 'files') => void;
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
    // If in Client Mode, render the dedicated Client Dashboard completely
    if (isClientMode) {
        return (
            <div className="flex flex-col h-screen bg-[#0a0a0f] text-white font-sans overflow-hidden">
                {/* Client Header */}
                <header className="h-16 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-md flex items-center justify-between px-6 z-20">
                    <div className="flex items-center gap-3">
                        <Link href="/meetup-marketplace/startup" className="p-2 text-gray-400 hover:text-white transition-colors -ml-2 mr-1">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg shadow-lg shadow-green-500/20">
                            <Shield className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                            SecureShare <span className="text-xs font-normal text-green-400 border border-green-500/30 px-2 py-0.5 rounded ml-2">CLIENT VIEW</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Demo Mode Toggle (Kept accessbile to switch back) */}
                        <button
                            onClick={onToggleMode}
                            className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                        >
                            Switch to Agency Admin
                        </button>

                        <div className="flex items-center gap-2">
                            <div className="text-right hidden md:block">
                                <div className="text-sm font-bold text-white">Client Session</div>
                                <div className="text-xs text-green-400">Encrypted Connection</div>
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
        <div className="flex h-screen bg-[#0a0a0a] text-white overflow-hidden font-sans selection:bg-cyan-500/30">
            {/* Sidebar Navigation */}
            <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="w-20 lg:w-64 bg-[#111] border-r border-white/5 flex flex-col justify-between p-4 z-20"
            >
                <div>
                    <div className="flex items-center gap-3 mb-8 px-2">
                        <Link href="/meetup-marketplace/student" className="absolute top-4 left-4 p-2 text-gray-500 hover:text-white transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div className="p-2 ml-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg shadow-lg shadow-cyan-500/20">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <span className="hidden lg:block text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                            SecureShare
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

                    <button className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                        <LogOut className="w-5 h-5" />
                        <span className="hidden lg:block font-medium">Disconnect</span>
                    </button>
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
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-right hidden md:block">
                            <div className="text-sm font-bold text-white">Agency ID: {agencyId}</div>
                            <div className="text-xs text-green-400">Connection Secure</div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10" />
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
    );
};

export default SecureDashboard;
