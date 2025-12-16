"use client";

import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import AIBot from "@/components/AIBot";
import { Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, History, Plus, X, TrendingUp, TrendingDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function WalletPage() {
    const [balance, setBalance] = useState(1500);
    const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
    const [addAmount, setAddAmount] = useState("");
    const [filterType, setFilterType] = useState<"All" | "credit" | "debit">("All");

    const [transactions, setTransactions] = useState<any[]>([]);

    // 1. Load Data from LocalStorage on Mount
    useEffect(() => {
        const savedData = localStorage.getItem('wallet_data');
        if (savedData) {
            const parsed = JSON.parse(savedData);
            setBalance(parsed.balance);
            setTransactions(parsed.transactions);
        } else {
            // Initial Mock Data
            const initialTransactions = [
                {
                    id: 1,
                    type: "debit",
                    title: "Hackathon Registration",
                    date: "Today, 10:30 AM",
                    amount: 500,
                    status: "Completed"
                },
                {
                    id: 2,
                    type: "credit",
                    title: "Project Reward",
                    date: "Yesterday, 2:15 PM",
                    amount: 2000,
                    status: "Completed"
                },
                {
                    id: 3,
                    type: "debit",
                    title: "Mentorship Session",
                    date: "Dec 05, 2025",
                    amount: 300,
                    status: "Completed"
                }
            ];
            setTransactions(initialTransactions);
            setBalance(1500);
            // Save initial state immediately
            localStorage.setItem('wallet_data', JSON.stringify({
                balance: 1500,
                transactions: initialTransactions
            }));
        }
    }, []);

    // 2. Save Data to LocalStorage whenever state changes
    useEffect(() => {
        if (transactions.length > 0) { // Avoid overwriting with empty array on initial render before load
            localStorage.setItem('wallet_data', JSON.stringify({
                balance,
                transactions
            }));
        }
    }, [balance, transactions]);

    const filteredTransactions = useMemo(() => {
        if (filterType === "All") return transactions;
        return transactions.filter(t => t.type === filterType);
    }, [transactions, filterType]);

    const totalIncome = transactions.filter(t => t.type === "credit").reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpense = transactions.filter(t => t.type === "debit").reduce((acc, curr) => acc + curr.amount, 0);

    const handleAddMoney = (e: React.FormEvent) => {
        e.preventDefault();
        const amount = Number(addAmount);
        if (amount > 0) {
            setBalance(prev => prev + amount);
            const newTx = {
                id: Date.now(),
                type: "credit",
                title: "Wallet Top-up",
                date: "Just now",
                amount: amount,
                status: "Completed"
            };
            setTransactions([newTx, ...transactions]);
            setAddAmount("");
            setIsAddMoneyOpen(false);
        }
    };

    return (
        <main className="min-h-screen bg-neon-dark text-white selection:bg-neon-cyan selection:text-neon-dark">
            <Navbar />
            <AIBot />

            <div className="pt-24 px-4 pb-20 max-w-5xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Balance & Stats */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Balance Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 border border-white/10 rounded-3xl p-8 relative overflow-hidden shadow-2xl"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-neon-blue/20 blur-[100px] rounded-full" />

                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-white/10 rounded-lg">
                                        <Wallet className="w-6 h-6 text-neon-cyan" />
                                    </div>
                                    <span className="text-gray-400 font-medium">Total Balance</span>
                                </div>
                                <h1 className="text-5xl font-bold text-white mb-8">
                                    ₹{balance.toLocaleString()}
                                </h1>

                                <div className="flex gap-4">
                                    <button
                                        onClick={() => setIsAddMoneyOpen(true)}
                                        className="flex-1 py-3 bg-neon-blue text-black rounded-xl font-bold hover:bg-neon-cyan transition-colors flex items-center justify-center gap-2 shadow-lg shadow-neon-blue/20"
                                    >
                                        <Plus className="w-5 h-5" />
                                        Add Money
                                    </button>
                                    <button className="flex-1 py-3 bg-white/10 text-white rounded-xl font-bold hover:bg-white/20 transition-colors flex items-center justify-center gap-2 border border-white/10">
                                        <ArrowUpRight className="w-5 h-5" />
                                        Withdraw
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        {/* Financial Overview */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                <div className="flex items-center gap-2 mb-2 text-green-400">
                                    <TrendingUp className="w-5 h-5" />
                                    <span className="font-bold">Income</span>
                                </div>
                                <p className="text-2xl font-bold text-white">₹{totalIncome.toLocaleString()}</p>
                                <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
                                    <div className="h-full bg-green-500 w-[70%]" />
                                </div>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                                <div className="flex items-center gap-2 mb-2 text-red-400">
                                    <TrendingDown className="w-5 h-5" />
                                    <span className="font-bold">Expense</span>
                                </div>
                                <p className="text-2xl font-bold text-white">₹{totalExpense.toLocaleString()}</p>
                                <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
                                    <div className="h-full bg-red-500 w-[40%]" />
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-pointer group">
                                <CreditCard className="w-8 h-8 text-neon-purple mb-4 group-hover:scale-110 transition-transform" />
                                <h3 className="font-bold text-white">Linked Cards</h3>
                                <p className="text-sm text-gray-400">Manage payment methods</p>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-pointer group">
                                <History className="w-8 h-8 text-neon-cyan mb-4 group-hover:scale-110 transition-transform" />
                                <h3 className="font-bold text-white">Statements</h3>
                                <p className="text-sm text-gray-400">Download monthly reports</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Transactions */}
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-fit lg:sticky lg:top-24">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <History className="w-5 h-5 text-gray-400" />
                                Activity
                            </h2>
                            <select
                                className="bg-black/50 border border-white/10 rounded-lg px-3 py-1 text-xs text-white focus:outline-none focus:border-neon-blue/50"
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value as any)}
                            >
                                <option value="All">All</option>
                                <option value="credit">Incoming</option>
                                <option value="debit">Outgoing</option>
                            </select>
                        </div>

                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                            <AnimatePresence>
                                {filteredTransactions.map((tx) => (
                                    <motion.div
                                        key={tx.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="flex items-center justify-between group p-3 rounded-xl hover:bg-white/5 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-full ${tx.type === 'credit' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                                                }`}>
                                                {tx.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white text-sm group-hover:text-neon-blue transition-colors">
                                                    {tx.title}
                                                </h4>
                                                <p className="text-xs text-gray-500">{tx.date}</p>
                                            </div>
                                        </div>
                                        <div className={`font-bold ${tx.type === 'credit' ? 'text-green-500' : 'text-white'
                                            }`}>
                                            {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {filteredTransactions.length === 0 && (
                                <p className="text-center text-gray-500 text-sm py-4">No transactions found.</p>
                            )}
                        </div>

                        <button className="w-full mt-6 py-2 text-sm text-gray-400 hover:text-white transition-colors border-t border-white/10">
                            View All Transactions
                        </button>
                    </div>
                </div>
            </div>

            {/* Add Money Modal */}
            <AnimatePresence>
                {isAddMoneyOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsAddMoneyOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative bg-[#111] border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl"
                        >
                            <button
                                onClick={() => setIsAddMoneyOpen(false)}
                                className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-400" />
                            </button>

                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <Plus className="w-6 h-6 text-neon-blue" />
                                Add Money
                            </h2>

                            <form onSubmit={handleAddMoney} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Amount (₹)</label>
                                    <input
                                        autoFocus
                                        required
                                        type="number"
                                        min="1"
                                        placeholder="Enter amount..."
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-lg focus:outline-none focus:border-neon-blue/50"
                                        value={addAmount}
                                        onChange={e => setAddAmount(e.target.value)}
                                    />
                                </div>

                                <div className="flex gap-2">
                                    {[500, 1000, 2000].map(amt => (
                                        <button
                                            key={amt}
                                            type="button"
                                            onClick={() => setAddAmount(amt.toString())}
                                            className="flex-1 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:border-neon-blue/30 transition-all"
                                        >
                                            +₹{amt}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="submit"
                                    className="w-full py-4 bg-neon-blue text-black font-bold rounded-xl hover:bg-neon-cyan transition-colors shadow-lg shadow-neon-blue/20"
                                >
                                    Confirm Payment
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </main>
    );
}
