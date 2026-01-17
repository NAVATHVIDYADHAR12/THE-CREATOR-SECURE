"use client";

import React, { useState, useEffect } from "react";
import {
    Shield, Lock, FileText, Upload, Plus, Search,
    MoreVertical, Eye, Download, Share2, Clock, CheckCircle, X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { db } from "@/lib/secure-storage"; // Reuse the robust storage we built

export default function BusinessSecureVault() {
    const [activeTab, setActiveTab] = useState("My Documents");
    const [files, setFiles] = useState<any[]>([]);
    const [uploadModalOpen, setUploadModalOpen] = useState(false);

    // Upload State
    const [fileToUpload, setFileToUpload] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    // Load Files
    const loadFiles = async () => {
        try {
            const data = await db.getAllByCategory('vault');
            setFiles(data);
        } catch (e) {
            console.error("Failed to load vault:", e);
        }
    };

    useEffect(() => {
        loadFiles();
        const unsub = db.subscribe(loadFiles);
        return () => unsub();
    }, []);

    // Handle File Upload (Simplified adaptation of WatermarkStudio)
    const handleFileUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!fileToUpload) return;

        setIsProcessing(true);

        // Mock processing delay
        await new Promise(r => setTimeout(r, 1500));

        const reader = new FileReader();
        reader.onload = async (event) => {
            const src = event.target?.result as string;

            const newFile = {
                id: crypto.randomUUID(),
                name: fileToUpload.name,
                category: 'vault', // Set private category
                type: fileToUpload.type.startsWith('image/') ? 'image' :
                    fileToUpload.type.startsWith('video/') ? 'video' : 'document',
                src: src,
                originalSrc: src, // In a real app, this might be different
                date: new Date().toISOString(),
                price: 0, // Business docs usually free for partners? Or we can add price field later.
                watermarkSettings: {
                    text: "CONFIDENTIAL",
                    opacity: 0.3,
                    rotation: -45,
                    isRepeated: true
                }
            };

            await db.add(newFile as any);
            setIsProcessing(false);
            setUploadModalOpen(false);
            setFileToUpload(null);
        };
        reader.readAsDataURL(fileToUpload);
    };

    return (
        <div className="min-h-screen bg-[#080c14] text-white font-sans text-sm">
            {/* Header */}
            <div className="h-16 bg-[#0f1422] border-b border-blue-900/20 px-8 flex items-center justify-between sticky top-0 z-30">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600/20 rounded-lg text-blue-400">
                        <Shield size={20} />
                    </div>
                    <div>
                        <h1 className="font-bold text-gray-100">Secure Business Vault</h1>
                        <p className="text-xs text-blue-500">Encrypted Storage • AES-256</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <Link href="/meetup-marketplace/businessman" className="px-4 py-2 text-gray-400 hover:text-white transition">
                        Back to Ecosystem
                    </Link>
                    <button
                        onClick={() => setUploadModalOpen(true)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-900/20"
                    >
                        <Plus size={16} /> Secure Upload
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-8">
                {/* Stats */}
                <div className="grid grid-cols-4 gap-4 mb-8">
                    <div className="bg-[#121829] p-4 rounded-xl border border-white/5">
                        <div className="text-gray-400 text-xs text-transform uppercase font-bold mb-1">Total Protected</div>
                        <div className="text-2xl font-bold text-white">{files.length}</div>
                    </div>
                    <div className="bg-[#121829] p-4 rounded-xl border border-white/5">
                        <div className="text-gray-400 text-xs text-transform uppercase font-bold mb-1">Storage Used</div>
                        <div className="text-2xl font-bold text-white">{(files.length * 2.5).toFixed(1)} MB</div>
                    </div>
                    <div className="bg-[#121829] p-4 rounded-xl border border-white/5">
                        <div className="text-gray-400 text-xs text-transform uppercase font-bold mb-1">Access Grants</div>
                        <div className="text-2xl font-bold text-green-400">Active</div>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex gap-2">
                        {["My Documents", "Shared with Me"].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === tab
                                    ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                                    : "text-gray-500 hover:bg-white/5"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
                        <input className="bg-[#121829] border border-white/5 rounded-lg py-2 pl-9 pr-4 text-gray-300 focus:outline-none focus:border-blue-500" placeholder="Search files..." />
                    </div>
                </div>

                {/* Files Grid */}
                {files.length === 0 ? (
                    <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-2xl">
                        <Lock className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                        <h3 className="text-gray-400 font-bold text-lg">Vault is Empty</h3>
                        <p className="text-gray-600">Upload documents to secure them with watermarking & DRM.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {files.map(file => (
                            <motion.div
                                key={file.id}
                                layout
                                className="bg-[#121829] border border-white/5 hover:border-blue-500/40 rounded-xl p-4 group transition relative"
                            >
                                <div className="aspect-[4/3] bg-black/40 rounded-lg mb-3 flex items-center justify-center overflow-hidden border border-white/5">
                                    {file.type === 'image' && <img src={file.src} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition" />}
                                    {file.type === 'video' && <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"><div className="w-0 h-0 border-l-[12px] border-l-white border-y-[8px] border-y-transparent ml-1" /></div>}
                                    {file.type === 'document' && <FileText className="w-12 h-12 text-blue-400" />}
                                </div>

                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-gray-200 truncate w-40" title={file.name}>{file.name}</h3>
                                        <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                            <Clock size={10} /> {new Date(file.date).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <button className="text-gray-500 hover:text-white"><MoreVertical size={16} /></button>
                                </div>

                                <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                                    <button className="flex-1 py-1.5 bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white rounded font-bold text-xs flex items-center justify-center gap-1 transition">
                                        <Eye size={12} /> View
                                    </button>
                                    <button className="flex-1 py-1.5 bg-white/5 text-gray-400 hover:bg-white/10 rounded font-bold text-xs flex items-center justify-center gap-1 transition">
                                        <Share2 size={12} /> Share
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            <AnimatePresence>
                {uploadModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-[#1a1f2e] border border-blue-500/20 w-full max-w-lg rounded-2xl p-8 shadow-2xl relative">
                            <button onClick={() => setUploadModalOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X /></button>
                            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                                <Upload className="text-blue-500" /> Secure Upload
                            </h2>

                            {isProcessing ? (
                                <div className="py-12 text-center">
                                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                    <p className="text-blue-400 font-bold animate-pulse">Encrypting & Watermarking...</p>
                                </div>
                            ) : (
                                <form onSubmit={handleFileUpload} className="space-y-6">
                                    <div className="border-2 border-dashed border-blue-500/30 rounded-xl p-8 text-center hover:bg-blue-500/5 transition cursor-pointer relative">
                                        <input
                                            type="file"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={e => setFileToUpload(e.target.files?.[0] || null)}
                                        />
                                        <Upload className="w-12 h-12 text-blue-500/50 mx-auto mb-4" />
                                        <p className="text-gray-300 font-bold">{fileToUpload ? fileToUpload.name : "Click to select file"}</p>
                                        <p className="text-gray-500 text-xs mt-2">Supports IMG, MP4, PDF • Max 100MB</p>
                                    </div>

                                    <button disabled={!fileToUpload} type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition shadow-lg shadow-blue-500/20">
                                        Process & Store
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
