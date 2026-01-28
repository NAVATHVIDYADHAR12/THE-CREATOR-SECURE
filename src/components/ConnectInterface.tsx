"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Lock, FileText, Upload, CheckCircle, X, Shield, Users } from "lucide-react";
import { useRouter } from "next/navigation";

interface ConnectInterfaceProps {
    mode: "client" | "creator";
}

export default function ConnectInterface({ mode }: ConnectInterfaceProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [connectedUser, setConnectedUser] = useState<any | null>(null);
    const router = useRouter();

    const handleSearchStart = () => {
        if (!searchTerm.trim()) return;
        setShowVerifyModal(true);
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsVerifying(true);

        try {
            const res = await fetch('/api/verify-user', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: searchTerm })
            });

            const data = await res.json();

            if (res.ok) {
                // Success
                setTimeout(() => {
                    setConnectedUser(data.user);
                    setShowVerifyModal(false);
                    // In a real app, we might redirect to a specific validated session page
                    // But for this single-page feel, we update the state to show the dashboard
                }, 1000);
            } else {
                alert(data.message || "Verification Failed");
                setShowVerifyModal(false);
            }
        } catch (err) {
            console.error(err);
            alert("Connection Error");
            setShowVerifyModal(false);
        } finally {
            setIsVerifying(false);
        }
    };

    // If connected, show the "Secure Dashboard" view (matches user's description of sharing work)
    if (connectedUser) {
        return (
            <div className="min-h-screen bg-black text-white p-6">
                <header className="flex justify-between items-center mb-8 pb-6 border-b border-white/10">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-neon-blue to-neon-purple p-[2px]">
                            <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                                <span className="font-bold">{connectedUser.name[0]}</span>
                            </div>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
                                Secure Channel Active
                            </h1>
                            <div className="flex items-center gap-2 text-xs text-green-400">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                Connected with {connectedUser.name} ({connectedUser.role})
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => setConnectedUser(null)}
                        className="px-4 py-2 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/10 text-sm"
                    >
                        Terminate Session
                    </button>
                </header>

                <div className="grid md:grid-cols-12 gap-6">
                    {/* Chat / Messages Panel */}
                    <div className="md:col-span-4 bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col h-[70vh]">
                        <h3 className="font-bold mb-4 flex items-center gap-2 text-neon-blue"><Users size={18} /> Encrypted Messages</h3>
                        <div className="flex-1 bg-black/40 rounded-xl p-4 mb-4 overflow-y-auto space-y-3">
                            <div className="text-center text-xs text-gray-600 my-4">--- Session Started ---</div>
                            <div className="flex justify-end">
                                <div className="bg-neon-blue/20 text-neon-blue px-3 py-2 rounded-lg rounded-tr-none text-sm max-w-[80%]">
                                    Hello! I've connected to review the files.
                                </div>
                            </div>
                            <div className="flex justify-start">
                                <div className="bg-white/10 text-white px-3 py-2 rounded-lg rounded-tl-none text-sm max-w-[80%]">
                                    Hi {connectedUser.name}! Access granted. Check the shared folder.
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <input className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-neon-blue" placeholder="Type secure message..." />
                            <button className="p-2 bg-neon-blue text-black rounded-lg"><CheckCircle size={18} /></button>
                        </div>
                    </div>

                    {/* Files Panel */}
                    <div className="md:col-span-8 space-y-6">
                        <div className="bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-2xl p-8 text-center border-dashed hover:border-neon-purple/50 transition-all cursor-pointer">
                            <Upload className="mx-auto text-gray-500 mb-4" size={40} />
                            <h3 className="text-xl font-bold mb-2">Secure File Transfer</h3>
                            <p className="text-gray-500">Drag & drop encrypted assets here to share with {connectedUser.name}</p>
                        </div>

                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <h3 className="font-bold mb-4 flex items-center gap-2 text-neon-purple"><FileText size={18} /> Shared Repository</h3>
                            <table className="w-full text-left text-sm">
                                <thead className="text-gray-500 border-b border-white/10">
                                    <tr>
                                        <th className="pb-3">Filename</th>
                                        <th className="pb-3">Size</th>
                                        <th className="pb-3">Status</th>
                                        <th className="pb-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    <tr className="group hover:bg-white/5 transition-colors">
                                        <td className="py-3 font-medium">Project_Scope_v2.pdf</td>
                                        <td className="py-3 text-gray-500">2.4 MB</td>
                                        <td className="py-3 text-green-400">Encrypted</td>
                                        <td className="py-3 text-right">
                                            <button className="text-neon-blue hover:underline">Download</button>
                                        </td>
                                    </tr>
                                    <tr className="group hover:bg-white/5 transition-colors">
                                        <td className="py-3 font-medium">Design_Assets.zip</td>
                                        <td className="py-3 text-gray-500">145 MB</td>
                                        <td className="py-3 text-green-400">Encrypted</td>
                                        <td className="py-3 text-right">
                                            <button className="text-neon-blue hover:underline">Download</button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default View: The "Search" Bar
    return (
        <div className="min-h-screen bg-neon-dark text-white p-6 flex flex-col items-center pt-20">
            <h1 className="text-3xl font-bold mb-2">
                {mode === "client" ? "Internal Client Portal" : "Secure Creator Studio"}
            </h1>
            <p className="text-gray-400 mb-8 max-w-md text-center">
                Search for a connection ID to initiate a secure handshake protocol.
            </p>

            <div className="relative w-full max-w-xl group">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter Unique ID (e.g. 8f92-xx...)"
                    className="w-full px-6 py-4 bg-black/50 border border-white/20 rounded-full text-lg focus:border-neon-blue focus:ring-1 focus:ring-neon-blue outline-none transition-all shadow-[0_0_20px_rgba(0,0,0,0.5)] pr-14"
                />
                <button
                    onClick={handleSearchStart}
                    className="absolute right-2 top-2 p-2 bg-neon-blue text-black rounded-full hover:bg-neon-cyan transition-colors"
                >
                    <Search size={20} />
                </button>
            </div>


            {/* Verification Modal (The Popup requested) */}
            <AnimatePresence>
                {showVerifyModal && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
                        >
                            {/* Glow Effect */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-neon-blue/20 rounded-full blur-[60px] pointer-events-none" />

                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
                                    <Lock size={32} className="text-neon-blue" />
                                </div>
                                <h2 className="text-xl font-bold mb-1">Secure Connection Required</h2>
                                <p className="text-gray-400 text-sm">Verifying identity for ID:</p>
                                <code className="text-neon-cyan bg-black/50 px-2 py-1 rounded text-sm mt-2 block w-fit mx-auto border border-neon-cyan/20">
                                    {searchTerm}
                                </code>
                            </div>

                            <form onSubmit={handleVerify}>
                                <div className="mb-6">
                                    <label className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2 block">Confirm ID</label>
                                    <input
                                        value={searchTerm}
                                        readOnly
                                        className="w-full bg-black border border-white/20 rounded-lg px-4 py-3 text-gray-300 outline-none focus:border-neon-blue transition-colors"
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowVerifyModal(false)}
                                        className="flex-1 py-3 border border-white/10 rounded-lg hover:bg-white/5 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 bg-neon-blue text-black font-bold rounded-lg hover:bg-neon-cyan shadow-[0_0_15px_rgba(0,243,255,0.3)] transition-all flex items-center justify-center gap-2"
                                    >
                                        {isVerifying ? "Verifying..." : "Establish Secure Channel"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
