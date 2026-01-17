"use client";

import React, { useState, useEffect } from "react";
import { mentorshipStorage, MentorshipFile } from "../secure-storage/mentorship-storage";
import { Search, ShoppingBag, Shield, ArrowLeft, Filter, Download } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function MentorshipMarketPage() {
    const [items, setItems] = useState<MentorshipFile[]>([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        mentorshipStorage.seedMarketData().then(() => {
            loadItems();
        });
    }, []);

    const loadItems = async () => {
        const data = await mentorshipStorage.getFilesByCategory('market');
        setItems(data);
    };

    const handleBuy = (item: MentorshipFile) => {
        alert(`Purchased ${item.name} for $${item.price}! Added to your Vault.`);
        // Logic to copy to vault would go here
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
                            <Shield className="text-green-400" /> Mentorship Market
                        </h1>
                        <p className="text-sm text-gray-400">Secure Assets & Professional Services</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search assets..."
                            className="bg-black/50 border border-white/10 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:border-green-500 transition-colors w-64"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button className="p-3 bg-green-600/20 text-green-400 rounded-full hover:bg-green-600/30 transition-colors relative">
                        <ShoppingBag size={20} />
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white">0</span>
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.length === 0 && (
                    <div className="col-span-full text-center py-20 text-gray-500">
                        Loading secure assets...
                    </div>
                )}

                {items.filter(i => i.name.toLowerCase().includes(search.toLowerCase())).map((item, index) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        key={item.id}
                        className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-green-500/50 transition-all group relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 bg-green-600 px-3 py-1 text-xs font-bold rounded-bl-xl z-10">
                            ${item.price}
                        </div>

                        <div className="h-40 bg-gray-800 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                            <Shield className="w-12 h-12 text-gray-600 group-hover:text-green-400 transition-colors z-10" />
                            <div className="absolute inset-0 bg-green-500/5 group-hover:bg-green-500/10 transition-colors" />
                        </div>

                        <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                        <p className="text-xs text-gray-400 mb-4">{item.description}</p>
                        <p className="text-xs text-gray-500 mb-6 flex items-center gap-1">
                            <Shield size={12} /> Verified by Professional
                        </p>

                        <button
                            onClick={() => handleBuy(item)}
                            className="w-full py-3 bg-white/10 hover:bg-green-600 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2 group-hover:shadow-[0_0_15px_rgba(34,197,94,0.3)]"
                        >
                            <ShoppingBag size={16} /> Purchase Securely
                        </button>
                    </motion.div>
                ))}
            </main>
        </div>
    );
}
