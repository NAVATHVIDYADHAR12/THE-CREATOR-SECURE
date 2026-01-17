"use client";

import React, { useState, useEffect, useRef } from "react";
import { mentorshipStorage, MentorshipFile } from "../secure-storage/mentorship-storage";
import { Shield, Lock, Upload, FileText, Image as ImageIcon, Video, MoreVertical, Search, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function MentorshipVaultPage() {
    const [files, setFiles] = useState<MentorshipFile[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        loadFiles();
    }, []);

    const loadFiles = async () => {
        const data = await mentorshipStorage.getFilesByCategory('vault');
        setFiles(data);
    };

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            const src = event.target?.result as string;
            const newFile: MentorshipFile = {
                id: crypto.randomUUID(),
                name: file.name,
                type: file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'document',
                src: src, // In real app, avoid storing large base64 in IndexedDB if possible, but okay for mock
                date: new Date().toISOString(),
                owner: 'student', // Default to current user role mock
                category: 'vault'
            };

            await mentorshipStorage.addFile(newFile);
            loadFiles();
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="min-h-screen bg-black text-white p-6">
            <header className="max-w-7xl mx-auto mb-10 flex justify-between items-center bg-gray-900/50 p-6 rounded-2xl border border-white/10 backdrop-blur-md sticky top-4 z-50">
                <div className="flex items-center gap-4">
                    <Link href="/real-world-mentorship/student" className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <ArrowLeft />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2">
                            <Lock className="text-purple-400" /> Secure Vault
                        </h1>
                        <p className="text-sm text-gray-400">Encrypted Private Storage</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-6 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(147,51,234,0.3)]"
                    >
                        <Upload size={18} /> Upload File
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleUpload}
                    />
                </div>
            </header>

            <main className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 mb-8">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center" >
                        <div className="flex justify-center gap-8 mb-4">
                            <div className="text-center">
                                <h3 className="text-3xl font-bold">{files.length}</h3>
                                <p className="text-xs text-gray-400">Protected Files</p>
                            </div>
                            <div className="text-center">
                                <h3 className="text-3xl font-bold text-green-400">AES-256</h3>
                                <p className="text-xs text-gray-400">Encryption Level</p>
                            </div>
                        </div>
                    </div>
                </div>

                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Lock size={18} className="text-gray-400" /> My Documents
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {files.length === 0 && (
                        <div className="col-span-full py-20 text-center border-2 border-dashed border-white/10 rounded-2xl">
                            <Lock size={40} className="mx-auto text-gray-600 mb-4" />
                            <p className="text-gray-500">Vault is empty. Upload confidential documents securely.</p>
                        </div>
                    )}

                    {files.map((file) => (
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            key={file.id}
                            className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors group cursor-pointer"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-black/50 rounded-lg text-purple-400">
                                    {file.type === 'image' ? <ImageIcon size={20} /> :
                                        file.type === 'video' ? <Video size={20} /> : <FileText size={20} />}
                                </div>
                                <button className="text-gray-500 hover:text-white">
                                    <MoreVertical size={16} />
                                </button>
                            </div>
                            <h3 className="font-medium text-sm truncate mb-1">{file.name}</h3>
                            <p className="text-[10px] text-gray-500">{new Date(file.date).toLocaleDateString()}</p>

                            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
                                <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded">Encrypted</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>
        </div>
    );
}
