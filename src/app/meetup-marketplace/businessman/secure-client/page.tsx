"use client";

import React, { useState, useEffect } from 'react';
import {
    Shield, Lock, Globe, File, Clock, Download, Play, Music,
    Image as ImageIcon, CheckCircle, DollarSign, FileText, Wallet
} from 'lucide-react';
import { motion } from 'framer-motion';
import Link from "next/link";
import { db, ProtectedFile } from '@/lib/secure-storage';
import dynamic from 'next/dynamic';
const AIAgentPanel = dynamic(() => import('@/components/secure-connect/AIAgentPanel'), { ssr: false });

export default function BusinessSecureClientPage() {
    const [recentFiles, setRecentFiles] = useState<Omit<ProtectedFile, 'src' | 'originalSrc'>[]>([]);
    const [selectedFile, setSelectedFile] = useState<ProtectedFile | null>(null);
    const [purchasedFiles, setPurchasedFiles] = useState<string[]>([]);
    const [walletBalance, setWalletBalance] = useState(3508);
    const [viewFilter, setViewFilter] = useState<'all' | 'purchased'>('all');

    const filteredFiles = recentFiles.filter(f => {
        if (viewFilter === 'purchased') return purchasedFiles.includes(f.id);
        return true;
    });

    const loadData = async () => {
        try {
            // Load metadata only
            const files = await db.getAllByCategory('market');
            setRecentFiles(files);

            // Reselect logic
            if (selectedFile) {
                const stillExists = files.find(f => f.id === selectedFile.id);
                if (!stillExists) {
                    setSelectedFile(null);
                    if (files.length > 0) handleFileSelect(files[0].id);
                }
            } else if (files.length > 0) {
                handleFileSelect(files[0].id);
            }
        } catch (e) { console.error(e); }

        const savedPurchases = localStorage.getItem('purchased_files_ids');
        if (savedPurchases) setPurchasedFiles(JSON.parse(savedPurchases));

        const savedWalletData = localStorage.getItem('wallet_data');
        if (savedWalletData) {
            try {
                const parsed = JSON.parse(savedWalletData);
                setWalletBalance(parsed.balance);
            } catch (e) {
                console.error("Error parsing wallet data", e);
            }
        }
    };

    const handleFileSelect = async (id: string) => {
        try {
            const fullFile = await db.getFile(id);
            if (fullFile) setSelectedFile(fullFile);
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        loadData();
        const unsubscribe = db.subscribe(loadData);
        const handleStorageChange = () => loadData();
        window.addEventListener('storage', handleStorageChange);

        return () => {
            unsubscribe();
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const handlePurchase = (file: ProtectedFile) => {
        if (walletBalance < file.price) {
            alert(`Insufficient funds! Your Wallet Balance: $${walletBalance}`);
            return;
        }

        if (confirm(`Purchase license for "${file.name}"?\nPrice: $${file.price}\nCurrent Balance: $${walletBalance}`)) {
            const newBalance = walletBalance - file.price;
            setWalletBalance(newBalance);

            // Update shared wallet data
            const savedWalletData = localStorage.getItem('wallet_data');
            let transactions: any[] = [];
            if (savedWalletData) {
                try {
                    const parsed = JSON.parse(savedWalletData);
                    transactions = parsed.transactions || [];
                } catch (e) { console.error(e); }
            }

            const newTransaction = {
                id: Date.now(),
                type: "debit",
                title: `License: ${file.name}`,
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                amount: file.price,
                status: "Completed"
            };

            localStorage.setItem('wallet_data', JSON.stringify({
                balance: newBalance,
                transactions: [newTransaction, ...transactions]
            }));

            const newPurchased = [...purchasedFiles, file.id];
            setPurchasedFiles(newPurchased);
            localStorage.setItem('purchased_files_ids', JSON.stringify(newPurchased));

            handleDownload(file);
            window.dispatchEvent(new Event('storage'));
            alert(`Purchase Successful!`);
        }
    };

    const handleDownload = (file: ProtectedFile) => {
        const link = document.createElement('a');
        link.href = file.originalSrc || file.src;

        let ext = 'png';
        if (file.type === 'video') ext = 'mp4';
        if (file.type === 'document') ext = 'pdf';

        link.download = `${file.name.replace(/\s+/g, '_')}.${ext}`;
        link.click();
    };

    const getFileIcon = (type?: string) => {
        if (!type) return <File className="w-4 h-4 text-gray-400" />;
        if (type.startsWith('video')) return <Play className="w-4 h-4 text-blue-400" />;
        if (type === 'document') return <FileText className="w-4 h-4 text-amber-400" />;
        if (type.startsWith('image')) return <ImageIcon className="w-4 h-4 text-green-400" />;
        return <File className="w-4 h-4 text-gray-400" />;
    };

    return (
        <div className="min-h-screen bg-[#080c14] text-white font-sans flex flex-col">
            {/* Header */}
            <div className="h-16 bg-[#0f1422] border-b border-blue-900/20 px-6 flex items-center justify-between sticky top-0 z-40 shadow-lg">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600/20 rounded-lg text-blue-400">
                        <Lock size={20} />
                    </div>
                    <div>
                        <h1 className="font-bold text-gray-100 flex items-center gap-2">
                            Secure Market View <span className="bg-blue-600 text-[10px] px-2 py-0.5 rounded text-white shadow-lg shadow-blue-500/20">Client Mode</span>
                        </h1>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex bg-[#1a1f2e] rounded-lg p-1 border border-white/5">
                        <button
                            onClick={() => setViewFilter('all')}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewFilter === 'all' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-500 hover:text-white'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setViewFilter('purchased')}
                            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewFilter === 'purchased' ? 'bg-green-500/20 text-green-400' : 'text-gray-500 hover:text-white'}`}
                        >
                            Owned
                        </button>
                    </div>

                    <div className="flex items-center gap-2 bg-[#1a1f2e] px-4 py-1.5 rounded-full border border-white/5">
                        <Wallet className="text-green-400" size={16} />
                        <span className="font-mono text-green-400 font-bold">${walletBalance}</span>
                    </div>
                    <Link href="/meetup-marketplace/businessman" className="text-sm text-gray-400 hover:text-white transition">
                        Back to Ecosystem
                    </Link>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden p-4 gap-4">
                {/* LEFT: AI Panel (Reused) */}
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-80 flex flex-col gap-4 hidden lg:flex">
                    <div className="bg-[#111625] rounded-2xl border border-blue-900/20 overflow-hidden flex-1 flex flex-col min-h-0">
                        <div className="p-4 border-b border-white/5 bg-gradient-to-r from-blue-900/20 to-transparent">
                            <h3 className="font-bold text-sm text-blue-200">Encryption Assistant</h3>
                        </div>
                        <div className="flex-1 relative">
                            {/* Reusing existing AI Panel but wrapping/styling if needed. Direct usage is fine. */}
                            <AIAgentPanel />
                        </div>
                    </div>
                </motion.div>

                {/* CENTER: Viewer */}
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 bg-[#0f1422] rounded-2xl border border-blue-900/20 overflow-hidden relative flex flex-col shadow-2xl">
                    <div className="flex-1 relative bg-black/40 overflow-y-auto flex items-center justify-center p-8">
                        {selectedFile ? (
                            <div className="relative w-full h-full flex flex-col items-center justify-center max-w-5xl mx-auto">
                                <div className="relative w-full flex items-center justify-center bg-black/30 rounded-xl overflow-hidden min-h-[400px] border border-white/5">
                                    {selectedFile.type === 'image' && (
                                        <img src={purchasedFiles.includes(selectedFile.id) ? (selectedFile.originalSrc || selectedFile.src) : selectedFile.src} className="max-w-full max-h-[60vh] object-contain shadow-2xl rounded" />
                                    )}
                                    {selectedFile.type === 'video' && (
                                        <div className="relative w-full flex justify-center">
                                            <video src={selectedFile.src} className="max-w-full max-h-[60vh]" controls controlsList="nodownload" />
                                            {!purchasedFiles.includes(selectedFile.id) && selectedFile.watermarkSettings && (
                                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20 overflow-hidden">
                                                    <div style={{
                                                        opacity: selectedFile.watermarkSettings.opacity,
                                                        transform: `rotate(${selectedFile.watermarkSettings.rotation}deg)`,
                                                        fontSize: '48px', color: 'white', fontWeight: 'bold'
                                                    }}>
                                                        {selectedFile.watermarkSettings.text}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {selectedFile.type === 'document' && (
                                        <div className="text-center p-12">
                                            <FileText className="w-24 h-24 mx-auto text-amber-500 mb-6" />
                                            <h3 className="text-2xl font-bold text-white">{selectedFile.name}</h3>
                                            {!purchasedFiles.includes(selectedFile.id) && <div className="mt-4 text-red-400 bg-red-500/10 px-4 py-2 rounded border border-red-500/20">Locked Preview</div>}
                                        </div>
                                    )}
                                </div>

                                {/* Purchase Bar */}
                                <div className="mt-8 bg-[#1a1f2e] border border-blue-500/20 p-6 rounded-2xl flex items-center justify-between w-full shadow-lg">
                                    {purchasedFiles.includes(selectedFile.id) ? (
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center gap-3 text-green-400 font-bold bg-green-500/10 px-4 py-2 rounded-lg border border-green-500/20">
                                                <CheckCircle className="w-5 h-5" /> License Active
                                            </div>
                                            <button onClick={() => handleDownload(selectedFile)} className="px-8 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl flex items-center gap-2 transition hover:scale-105 shadow-lg shadow-green-500/20">
                                                <Download className="w-5 h-5" /> Download
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex flex-col">
                                                <span className="text-sm text-gray-500 uppercase font-bold">Price</span>
                                                <span className="text-3xl font-black text-white">${selectedFile.price}</span>
                                            </div>
                                            <button onClick={() => handlePurchase(selectedFile)} className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-3 transition hover:scale-105 shadow-lg shadow-blue-600/20">
                                                <DollarSign className="w-5 h-5" /> Buy License
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-gray-500">
                                <Lock className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                <p>Select a secure file to preview</p>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* RIGHT: List */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-80 flex flex-col gap-4">
                    <div className="bg-[#111625] rounded-2xl border border-blue-900/20 p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-sm mb-4 text-blue-200 uppercase tracking-wider">Available Assets</h3>
                        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                            {filteredFiles.map((file, idx) => (
                                <div key={idx} onClick={() => handleFileSelect(file.id)} className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedFile?.id === file.id ? 'bg-blue-600/20 border-blue-500/50' : 'bg-white/5 border-transparent hover:bg-white/10'
                                    }`}>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p-2 rounded-lg ${selectedFile?.id === file.id ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-gray-400'}`}>
                                            {getFileIcon(file.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm truncate text-white">{file.name}</div>
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {new Date(file.date).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        {purchasedFiles.includes(file.id) ? (
                                            <span className="text-green-400 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Access Granted</span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded bg-black/50 text-gray-400 border border-white/5">${file.price}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
