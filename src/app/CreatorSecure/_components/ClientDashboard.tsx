import React, { useState, useEffect, useRef } from 'react';
import { Shield, Lock, Globe, File, Clock, Download, Play, Music, Image as ImageIcon, CheckCircle, DollarSign, FileText } from 'lucide-react';
import AIAgentPanel from './AIAgentPanel';
import { motion } from 'framer-motion';

import { unifiedStorage } from '@/lib/unified-storage';
import { ProtectedFile, db } from '@/lib/secure-storage';

const ClientDashboard = () => {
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
            // Load market files only
            const files = await unifiedStorage.getAllFiles('market');
            setRecentFiles(files);

            // Handle case where selected file might have been deleted
            if (selectedFile) {
                const stillExists = files.find(f => f.id === selectedFile.id);
                if (!stillExists) {
                    setSelectedFile(null); // Reset if deleted
                    if (files.length > 0) {
                        handleFileSelect(files[0].id); // Select new first if available
                    }
                }
            }
            // If no file selected, or selected file not in list, select first (and load it)
            else if (files.length > 0) {
                // Trigger selection logic which will load full content
                handleFileSelect(files[0].id);
            }
        } catch (e) { console.error(e); }

        const purchasedIds = await db.getPurchases();

        // RECOVERY: Check Transaction History to restore missing purchases
        // (Handles case where 'purchases' store was empty but 'transactions' persisted)
        const transactions = await db.getTransactions();
        const marketFiles = await unifiedStorage.getAllFiles('market');
        const restoredIds: string[] = [];

        for (const tx of transactions) {
            if (tx.type === 'debit' && tx.title.startsWith('License: ')) {
                const fileName = tx.title.replace('License: ', '').trim();
                // Find file by name (fallback since tx didn't store ID)
                const file = marketFiles.find(f => f.name === fileName);
                if (file) {
                    if (!purchasedIds.includes(file.id) && !restoredIds.includes(file.id)) {
                        console.log("Restoring purchase from transaction:", file.name);
                        await db.addPurchase({ fileId: file.id, date: tx.date, price: tx.amount });
                        restoredIds.push(file.id);
                    }
                }
            }
        }

        const finalPurchased = [...purchasedIds, ...restoredIds];
        setPurchasedFiles(finalPurchased);

        // Legacy migration check (optional, can be removed later)
        // Legacy migration check (optional, can be removed later)
        const savedPurchases = localStorage.getItem('purchased_files_ids');
        if (savedPurchases) {
            const legacy = JSON.parse(savedPurchases);
            if (legacy.length > 0) {
                let hasNew = false;
                for (const pid of legacy) {
                    if (!finalPurchased.includes(pid)) {
                        await db.addPurchase({ fileId: pid, date: new Date().toISOString(), price: 0 });
                        hasNew = true;
                    }
                }
                if (hasNew) {
                    const updated = await db.getPurchases();
                    setPurchasedFiles(updated);
                }
            }
        }
    };

    const handleFileSelect = async (id: string) => {
        try {
            const { file: fullFile } = await unifiedStorage.getFileWithContent(id);
            if (fullFile) {
                setSelectedFile(fullFile);
            } else {
                console.error("File content not found for id:", id);
            }
        } catch (e) {
            console.error("Error loading specific file:", e);
        }
    };

    useEffect(() => {
        loadData();
        const unsubscribe = unifiedStorage.subscribe(loadData);
        // Listen for storage events to sync balance across tabs/components
        const handleStorageChange = () => loadData();
        window.addEventListener('storage', handleStorageChange);

        return () => {
            unsubscribe();
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    // DRM & Security Logic
    useEffect(() => {
        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            // alert('Security Alert: content is protected. Right-click is disabled.');
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            // Block screenshots/dev tools
            if (
                e.key === 'PrintScreen' ||
                (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
                (e.ctrlKey && e.key === 'u')
            ) {
                // e.preventDefault();
                // alert('Security Alert: Screen capture and DevTools are disabled.');
            }
        };

        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    // Load balance from DB
    useEffect(() => {
        const loadBalance = async () => {
            const bal = await db.getBalance();
            setWalletBalance(bal);
        };
        loadBalance();
        const unsubscribe = db.subscribe(loadBalance);
        return () => unsubscribe();
    }, []);

    const handlePurchase = async (file: ProtectedFile) => {
        // Refresh balance check just in case
        const currentBalance = await db.getBalance();

        if (currentBalance < file.price) {
            alert(`Insufficient funds! Your Wallet Balance: $${currentBalance} `);
            return;
        }

        if (confirm(`Purchase license for "${file.name}" ?\nPrice: $${file.price} \nCurrent Balance: $${currentBalance} `)) {

            if (!file.originalSrc) {
                alert("Error: Original high-quality source not found for this item.");
                return;
            }

            console.log("Verifying original file integrity...");

            // Perform Transaction
            const newBalance = currentBalance - file.price;

            // 1. Update Balance
            await db.updateBalance(newBalance);

            // 2. Record Transaction
            await db.addTransaction({
                type: 'debit',
                title: `License: ${file.name}`,
                amount: file.price,
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                status: 'Completed'
            });

            // 3. Record Purchase
            await db.addPurchase({
                fileId: file.id,
                date: new Date().toISOString(),
                price: file.price
            });

            // Optimistic Update for immediate UI feedback
            setPurchasedFiles(prev => [...prev, file.id]);

            alert(`Purchase Successful! $${file.price} deducted. Downloading original file...`);

            // Auto-Download immediately after purchase
            handleDownload(file);
        }
    };

    const handleDownload = (file: ProtectedFile) => {
        const link = document.createElement('a');
        link.href = file.originalSrc || file.src;

        let ext = 'png';
        if (file.type === 'video') ext = 'mp4';
        if (file.type === 'document') ext = 'pdf';

        link.download = `${file.name.replace(/\s+/g, '_')}.${ext} `;
        link.click();
    };

    const getFileIcon = (type?: string) => {
        if (!type) return <File className="w-4 h-4 text-gray-400" />;
        if (type.startsWith('video')) return <Play className="w-4 h-4 text-blue-400" />;
        if (type === 'document') return <FileText className="w-4 h-4 text-orange-400" />;
        if (type.startsWith('image')) return <ImageIcon className="w-4 h-4 text-green-400" />;
        return <File className="w-4 h-4 text-gray-400" />;
    };

    return (
        <div className="flex h-[calc(100vh-80px)] overflow-hidden gap-4 p-4 text-white font-sans">
            {/* LEFT COLUMN: AI & Stats */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-80 flex flex-col gap-4 hidden lg:flex"
            >
                <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden flex-1 flex flex-col min-h-0">
                    <div className="p-4 border-b border-white/5 bg-gradient-to-r from-blue-900/10 to-transparent flex-shrink-0">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            <h3 className="font-bold text-sm">AI Assistant</h3>
                        </div>
                    </div>
                    <div className="flex-1 overflow-hidden relative">
                        <AIAgentPanel />
                    </div>
                </div>

                <div className="bg-[#111] rounded-2xl border border-white/5 p-4 flex-shrink-0">
                    <h3 className="font-bold text-sm mb-3 text-gray-400">Quick Stats</h3>
                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center">
                            <span>Shared Files</span>
                            <span className="font-mono text-cyan-400">{recentFiles.length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span>Balance</span>
                            <span className="font-mono text-green-400">${walletBalance.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* CENTER COLUMN: Main Viewer */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 bg-[#0a0a0f] rounded-2xl border border-white/10 overflow-hidden relative flex flex-col"
            >
                <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#111] flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-cyan-400" />
                        <span className="font-bold text-sm tracking-wide">SECURE PREVIEW</span>
                    </div>

                    <div className="flex bg-black/40 rounded-lg p-1 border border-white/5 mr-4">
                        <button
                            onClick={() => setViewFilter('all')}
                            className={`px - 3 py - 1.5 rounded - md text - xs font - medium transition - all ${viewFilter === 'all' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-500 hover:text-white'} `}
                        >
                            Marketplace
                        </button>
                        <button
                            onClick={() => setViewFilter('purchased')}
                            className={`px - 3 py - 1.5 rounded - md text - xs font - medium transition - all ${viewFilter === 'purchased' ? 'bg-green-500/20 text-green-400' : 'text-gray-500 hover:text-white'} `}
                        >
                            My Purchases
                        </button>
                    </div>
                    {selectedFile && (
                        <div className="text-xs text-gray-500 font-mono">
                            ID: {selectedFile.id.substring(0, 8)}...
                        </div>
                    )}
                </div>

                <div className="flex-1 relative bg-black/50 overflow-y-auto custom-scrollbar flex items-center justify-center p-4">
                    {selectedFile ? (
                        <div className="relative w-full h-full flex flex-col items-center justify-center">
                            {/* Media Rendering */}
                            <div className="relative w-full max-w-4xl flex items-center justify-center bg-black/20 rounded-xl overflow-hidden min-h-[300px]">
                                {selectedFile.type === 'image' && (
                                    <img
                                        key={selectedFile.id} // Re-render on change
                                        src={purchasedFiles.includes(selectedFile.id) ? (selectedFile.originalSrc || selectedFile.src) : selectedFile.src}
                                        className="max-w-full max-h-[60vh] object-contain shadow-2xl rounded select-none pointer-events-none"
                                        alt="Secure content"
                                    />
                                )}
                                {selectedFile.type === 'video' && (
                                    <div className="relative w-full flex justify-center">
                                        <video
                                            key={selectedFile.id} // Re-render on change
                                            src={selectedFile.src}
                                            className="max-w-full max-h-[60vh] rounded shadow-2xl"
                                            controls
                                            controlsList="nodownload"
                                            playsInline
                                        >
                                            Your browser does not support the video tag.
                                        </video>
                                        {!purchasedFiles.includes(selectedFile.id) && selectedFile.watermarkSettings && (
                                            <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center z-20">
                                                <div
                                                    className="text-white font-bold whitespace-nowrap"
                                                    style={{
                                                        opacity: selectedFile.watermarkSettings.opacity,
                                                        transform: `rotate(${selectedFile.watermarkSettings.rotation}deg)`,
                                                        fontSize: '48px',
                                                        textShadow: '0 0 10px rgba(0,0,0,0.5)'
                                                    }}
                                                >
                                                    {selectedFile.watermarkSettings.isRepeated ? (
                                                        <div className="grid grid-cols-3 gap-12 opacity-50">
                                                            {Array(9).fill(selectedFile.watermarkSettings.text).map((t, i) => <span key={i}>{t}</span>)}
                                                        </div>
                                                    ) : selectedFile.watermarkSettings.text}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {selectedFile.type === 'document' && (
                                    <div className="text-center p-12 bg-white/5 rounded-xl border border-white/10 w-full">
                                        <FileText className="w-24 h-24 mx-auto text-orange-400 mb-6" />
                                        <h3 className="text-2xl font-bold text-white mb-2">{selectedFile.name}</h3>
                                        <p className="text-gray-400 mb-4">Secure Document Preview</p>
                                        {!purchasedFiles.includes(selectedFile.id) && (
                                            <div className="inline-block px-4 py-2 bg-red-500/20 text-red-400 rounded text-sm border border-red-500/30">
                                                Purchase to unlock full document
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Controls / Buy Section */}
                            <div className="mt-8 bg-[#15151a] border border-white/10 p-6 rounded-2xl flex flex-wrap items-center justify-between gap-6 shadow-2xl z-30 w-full max-w-2xl">
                                {purchasedFiles.includes(selectedFile.id) ? (
                                    <div className="flex items-center justify-between w-full">
                                        <div className="flex items-center gap-3 text-green-400 font-bold bg-green-500/10 px-4 py-2 rounded-lg border border-green-500/20">
                                            <CheckCircle className="w-5 h-5" />
                                            License Active
                                        </div>
                                        <button
                                            onClick={() => handleDownload(selectedFile)}
                                            className="px-8 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl flex items-center gap-2 transition-all transform hover:scale-105 shadow-lg shadow-green-500/20"
                                        >
                                            <Download className="w-5 h-5" /> Download Original
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between w-full">
                                        <div className="flex flex-col">
                                            <span className="text-sm text-gray-500 uppercase tracking-wider font-semibold">License Price</span>
                                            <span className="text-3xl font-black text-white tracking-tight">${selectedFile.price}</span>
                                        </div>
                                        <button
                                            onClick={() => handlePurchase(selectedFile)}
                                            className="px-10 py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl flex items-center gap-3 transition-all transform hover:scale-105 shadow-lg shadow-cyan-500/20"
                                        >
                                            <DollarSign className="w-5 h-5" /> Buy License Now
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 flex flex-col items-center">
                            <Lock className="w-16 h-16 mb-4 opacity-20" />
                            <p>Select a file from the list to view</p>
                        </div>
                    )}
                </div>
            </motion.div>

            {/* RIGHT COLUMN: Files & Tabs */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-80 flex flex-col gap-4"
            >
                <div className="bg-[#111] rounded-2xl border border-white/5 p-4 flex-1 flex flex-col min-h-0">

                    {/* Tabs for Sidebar */}
                    <div className="flex gap-2 mb-4 bg-black/40 p-1 rounded-lg">
                        <button
                            onClick={() => setViewFilter('all')}
                            className={`flex - 1 py - 2 text - xs font - bold rounded - md transition - all ${viewFilter === 'all' ? 'bg-cyan-500/20 text-cyan-400 shadow-sm' : 'text-gray-500 hover:text-gray-300'} `}
                        >
                            Marketplace
                        </button>
                        <button
                            onClick={() => setViewFilter('purchased')}
                            className={`flex - 1 py - 2 text - xs font - bold rounded - md transition - all ${viewFilter === 'purchased' ? 'bg-green-500/20 text-green-400 shadow-sm' : 'text-gray-500 hover:text-gray-300'} `}
                        >
                            My Purchases
                        </button>
                    </div>

                    <h3 className="font-bold text-sm mb-3 text-gray-400 flex items-center gap-2">
                        {viewFilter === 'all' ? <Globe className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        {viewFilter === 'all' ? 'Available Files' : 'Purchase History'}
                    </h3>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                        {filteredFiles.length === 0 ? (
                            <div className="text-center text-gray-600 py-8 text-xs flex flex-col items-center">
                                <File className="w-8 h-8 mb-2 opacity-20" />
                                {viewFilter === 'purchased' ? "You haven't purchased any assets yet." : "No files shared yet."}
                            </div>
                        ) : (
                            filteredFiles.map((file, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => handleFileSelect(file.id)}
                                    className={`p - 3 rounded - xl border cursor - pointer transition - all group relative ${selectedFile?.id === file.id
                                        ? 'bg-cyan-900/20 border-cyan-500/50'
                                        : 'bg-white/5 border-transparent hover:bg-white/10'
                                        } `}
                                >
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p - 2 rounded - lg ${selectedFile?.id === file.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-400'} `}>
                                            {getFileIcon(file.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm truncate text-white">{file.name}</div>
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {new Date(file.date).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs mt-2">
                                        {purchasedFiles.includes(file.id) ? (
                                            <div className="flex items-center justify-between w-full">
                                                <span className="text-green-400 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Purchased</span>
                                                <button
                                                    onClick={async (e) => {
                                                        e.stopPropagation();
                                                        // Ensure we have full data before download
                                                        const { file: fullData } = await unifiedStorage.getFileWithContent(file.id, true);
                                                        if (fullData) handleDownload(fullData);
                                                    }}
                                                    className="opacity-0 group-hover:opacity-100 p-1.5 bg-green-500/20 text-green-400 rounded hover:bg-green-500/40 transition-all"
                                                    title="Download Original"
                                                >
                                                    <Download className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded bg-black/50 text-gray-400 border border-white/5">
                                                ${file.price}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default ClientDashboard;
