"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Bus, Train, Ticket, Bot, Sparkles, Check, AlertCircle, ArrowRight } from "lucide-react";

interface ServiceProvidersModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const MOCK_SERVICES = [
    { id: 1, type: "Bus", name: "GreenLine Express", departure: "10:00 AM", duration: "2h 30m", price: 300, seats: 24, rating: 4.5 },
    { id: 2, type: "Bus", name: "City Connector", departure: "11:30 AM", duration: "3h 00m", price: 250, seats: 12, rating: 4.2 },
    { id: 3, type: "Train", name: "Metro Rapid", departure: "09:15 AM", duration: "1h 45m", price: 150, seats: 150, rating: 4.8 },
    { id: 4, type: "Train", name: "InterCity Rail", departure: "01:00 PM", duration: "2h 15m", price: 200, seats: 80, rating: 4.6 },
];

export default function ServiceProvidersModal({ isOpen, onClose }: ServiceProvidersModalProps) {
    const [activeTab, setActiveTab] = useState<'search' | 'history'>('search');
    const [origin, setOrigin] = useState("");
    const [destination, setDestination] = useState("");
    const [ticketCount, setTicketCount] = useState(1);
    const [isAutonomous, setIsAutonomous] = useState(false);
    const [results, setResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [bookingStatus, setBookingStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
    const [aiNotification, setAiNotification] = useState<string | null>(null);
    const [bookingHistory, setBookingHistory] = useState<any[]>([]);

    // Load history on mount
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        const history = localStorage.getItem('booking_history');
        if (history) {
            setBookingHistory(JSON.parse(history));
        }
    }, []);

    const generateMockResults = (from: string, to: string) => {
        const basePrice = Math.floor(Math.random() * 300) + 150; // Random base price 150-450
        return [
            { id: Date.now() + 1, type: "Bus", name: "GreenLine Express", departure: "10:00 AM", duration: "2h 30m", price: basePrice, seats: 24, rating: 4.5 },
            { id: Date.now() + 2, type: "Bus", name: "City Connector", departure: "11:30 AM", duration: "3h 00m", price: Math.floor(basePrice * 0.8), seats: 12, rating: 4.2 },
            { id: Date.now() + 3, type: "Train", name: "Metro Rapid", departure: "09:15 AM", duration: "1h 45m", price: Math.floor(basePrice * 1.2), seats: 150, rating: 4.9 },
            { id: Date.now() + 4, type: "Train", name: "InterCity Rail", departure: "01:00 PM", duration: "2h 15m", price: basePrice, seats: 80, rating: 4.6 },
        ];
    };

    const handleSearch = () => {
        if (!origin || !destination) return;
        setIsSearching(true);
        setResults([]);
        setAiNotification(null);

        // Simulate API delay
        setTimeout(() => {
            const newResults = generateMockResults(origin, destination);
            setResults(newResults);
            setIsSearching(false);

            if (isAutonomous) {
                initiateAutonomousBooking(newResults);
            }
        }, 1500);
    };

    const initiateAutonomousBooking = (currentResults: any[]) => {
        setAiNotification("AI Agent: Analyzing options for 'Cheap & Best'...");

        setTimeout(() => {
            // "Cheap and Best" logic: Score = (Rating * 100) - (Price * 0.5)
            // Higher score is better. Prioritizes high rating involved with lower price.
            const bestOption = [...currentResults].sort((a, b) => {
                const scoreA = (a.rating * 100) - (a.price * 0.5);
                const scoreB = (b.rating * 100) - (b.price * 0.5);
                return scoreB - scoreA;
            })[0];

            setAiNotification(`AI Agent: Selected '${bestOption.name}'. Best value at ₹${bestOption.price}. Booking...`);

            setTimeout(() => {
                processBooking(bestOption);
            }, 2000);
        }, 2000);
    };

    const processBooking = (service: any) => {
        setBookingStatus("processing");
        const totalCost = service.price * ticketCount;

        setTimeout(() => {
            const savedData = localStorage.getItem('wallet_data');
            let wallet = savedData ? JSON.parse(savedData) : { balance: 1500, transactions: [] };

            if (wallet.balance >= totalCost) {
                // Deduct balance
                wallet.balance -= totalCost;
                const newTx = {
                    id: Date.now(),
                    type: "debit",
                    title: `Travel: ${service.name} (${origin} -> ${destination})`,
                    date: new Date().toLocaleDateString(),
                    amount: totalCost,
                    status: "Completed"
                };
                wallet.transactions = [newTx, ...wallet.transactions];
                localStorage.setItem('wallet_data', JSON.stringify(wallet));

                // Save to Booking History
                const newBooking = {
                    id: Date.now(),
                    serviceName: service.name,
                    type: service.type,
                    origin,
                    destination,
                    date: new Date().toLocaleDateString(),
                    time: service.departure,
                    seats: ticketCount,
                    price: totalCost,
                    status: "Confirmed"
                };
                const updatedHistory = [newBooking, ...bookingHistory];
                setBookingHistory(updatedHistory);
                localStorage.setItem('booking_history', JSON.stringify(updatedHistory));

                setBookingStatus("success");
                setAiNotification(`Success! Booked ${ticketCount} ticket(s) for ₹${totalCost}.`);
            } else {
                setBookingStatus("error");
                setAiNotification("AI Agent: Booking failed. Insufficient funds in wallet.");
            }
        }, 1500);
    };

    const deleteBooking = (id: number) => {
        const updatedHistory = bookingHistory.filter(b => b.id !== id);
        setBookingHistory(updatedHistory);
        localStorage.setItem('booking_history', JSON.stringify(updatedHistory));
    };

    const handleManualBook = (service: any) => {
        // Reset autonomous if user manually clicks
        setAiNotification(null);
        processBooking(service);
    };

    // Close modal reset
    useEffect(() => {
        if (!isOpen) {
            setBookingStatus("idle");
            setResults([]);
            setAiNotification(null);
            setIsSearching(false);
            setOrigin("");
            setDestination("");
        }
    }, [isOpen]);

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-start pt-24 px-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0"
            />
            <motion.div
                initial={{ opacity: 0, y: -50, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -50, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="relative bg-[#111] border border-white/10 rounded-3xl w-full max-w-4xl h-[80vh] shadow-2xl overflow-hidden flex flex-col md:flex-row z-10"
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors z-20 text-gray-400 hover:text-white"
                >
                    <X size={20} />
                </button>

                {/* Left Panel: Inputs & Tabs */}
                <div className="w-full md:w-1/3 bg-white/5 border-r border-white/5 p-6 flex flex-col gap-6 overflow-y-auto z-10">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-neon-blue/20 rounded-lg text-neon-blue">
                                <Bus size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-white">Travel & Services</h2>
                        </div>

                        {/* Tab Switcher */}
                        <div className="flex bg-black/40 p-1 rounded-xl mb-4">
                            <button
                                onClick={() => setActiveTab('search')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'search' ? 'bg-neon-blue text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                Book Trip
                            </button>
                            <button
                                onClick={() => setActiveTab('history')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'history' ? 'bg-neon-blue text-black shadow-lg' : 'text-gray-400 hover:text-white'}`}
                            >
                                History
                            </button>
                        </div>

                        <p className="text-xs text-gray-400">
                            {activeTab === 'search'
                                ? "Find verified local transport and let AI handle the rest."
                                : "Manage your past travel bookings."}
                        </p>
                    </div>

                    {activeTab === 'search' ? (
                        <>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">From</label>
                                    <div className="relative mt-1">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                                        <input
                                            value={origin}
                                            onChange={(e) => setOrigin(e.target.value)}
                                            placeholder="Enter origin city..."
                                            className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-3 py-3 text-white text-sm focus:border-neon-blue outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">To</label>
                                    <div className="relative mt-1">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                                        <input
                                            value={destination}
                                            onChange={(e) => setDestination(e.target.value)}
                                            placeholder="Enter destination..."
                                            className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-3 py-3 text-white text-sm focus:border-neon-blue outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">Passengers</label>
                                    <div className="relative mt-1">
                                        <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                                        <input
                                            type="number"
                                            min={1}
                                            value={ticketCount}
                                            onChange={(e) => setTicketCount(parseInt(e.target.value))}
                                            className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-3 py-3 text-white text-sm focus:border-neon-blue outline-none transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-neon-purple/10 border border-neon-purple/20 rounded-xl p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2 text-neon-purple font-bold text-sm">
                                        <Bot size={16} />
                                        Autonomous AI
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={isAutonomous}
                                            onChange={() => setIsAutonomous(!isAutonomous)}
                                        />
                                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-neon-purple"></div>
                                    </label>
                                </div>
                                <p className="text-[10px] text-gray-400 leading-relaxed">
                                    AI automatically selects the <strong>Cheap & Best</strong> option (Highest Rating + Best Price) and books it instantly.
                                </p>
                            </div>

                            <button
                                onClick={handleSearch}
                                disabled={isSearching}
                                className="w-full py-3 bg-neon-blue text-black font-bold rounded-xl hover:bg-neon-cyan transition-colors flex items-center justify-center gap-2 mt-auto shadow-lg shadow-neon-blue/20"
                            >
                                {isSearching ? "Searching..." : "Find Services"} <ArrowRight size={18} />
                            </button>
                        </>
                    ) : (
                        // History Tab Content (Left side summary or placeholder)
                        <div className="flex-1 flex flex-col justify-center items-center text-center text-gray-500 opacity-50 space-y-4">
                            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                                <Ticket size={40} />
                            </div>
                            <p className="text-sm">Manage your past bookings here.</p>
                        </div>
                    )}
                </div>

                {/* Right Panel: Results | History */}
                <div className="w-full md:w-2/3 p-6 bg-[#0a0f1c] overflow-y-auto relative">
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-full h-full bg-[url('/grid.svg')] opacity-5 pointer-events-none" />

                    {activeTab === 'search' ? (
                        <>
                            {/* AI Notification Banner */}
                            <AnimatePresence>
                                {aiNotification && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="mb-6 p-4 rounded-xl bg-gradient-to-r from-gray-900 to-black border border-neon-purple/30 flex items-start gap-3 shadow-lg"
                                    >
                                        <div className="p-2 bg-neon-purple/20 rounded-full animate-pulse">
                                            <Sparkles size={16} className="text-neon-purple" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-bold text-white mb-1">AI Agent Active</h4>
                                            <p className="text-xs text-gray-300">{aiNotification}</p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Booking Status Overlay */}
                            {bookingStatus !== "idle" && (
                                <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8 text-center rounded-r-3xl">
                                    {bookingStatus === "processing" && (
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin" />
                                            <h3 className="text-xl font-bold text-white">Processing Booking...</h3>
                                            <p className="text-gray-400">Please wait while we confirm your tickets.</p>
                                        </div>
                                    )}
                                    {bookingStatus === "success" && (
                                        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.5)]">
                                                <Check size={32} className="text-white" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-white">Booking Confirmed!</h3>
                                            <p className="text-gray-300 max-w-sm">Your tickets have been sent to your email and the amount has been deducted from your wallet.</p>
                                            <div className="flex gap-4">
                                                <button onClick={() => { setBookingStatus("idle"); setActiveTab("history"); }} className="mt-4 px-6 py-2 bg-neon-blue text-black rounded-lg font-bold hover:bg-neon-cyan transition">View Ticket</button>
                                                <button onClick={onClose} className="mt-4 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white font-medium transition">Close</button>
                                            </div>
                                        </motion.div>
                                    )}
                                    {bookingStatus === "error" && (
                                        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.5)]">
                                                <AlertCircle size={32} className="text-white" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-white">Booking Failed</h3>
                                            <p className="text-gray-300 max-w-sm">Transaction failed. Please check your wallet balance and try again.</p>
                                            <button onClick={() => setBookingStatus("idle")} className="mt-4 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white font-medium transition">Try Again</button>
                                        </motion.div>
                                    )}
                                </div>
                            )}

                            {/* Results Grid */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                    Available Providers
                                    {results.length > 0 && <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-gray-400">{results.length} found</span>}
                                </h3>

                                {results.length === 0 && !isSearching ? (
                                    <div className="text-center py-20 text-gray-500 border-2 border-dashed border-white/5 rounded-2xl">
                                        <Bus size={48} className="mx-auto mb-4 opacity-50" />
                                        <p>Enter your route and search to see verified providers.</p>
                                    </div>
                                ) : (
                                    results.map(service => (
                                        <motion.div
                                            key={service.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between group hover:border-neon-blue/30 transition-all hover:bg-white/10"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-black/50 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-neon-blue transition-colors">
                                                    {service.type === 'Train' ? <Train size={24} /> : <Bus size={24} />}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-white text-lg">{service.name}</h4>
                                                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                                                        <span className="flex items-center gap-1"><MapPin size={10} /> {origin} → {destination}</span>
                                                        <span>•</span>
                                                        <span className="text-neon-cyan">{service.departure}</span>
                                                        <span>•</span>
                                                        <span>{service.duration}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <div className="text-xl font-bold text-neon-blue">₹{service.price}</div>
                                                <div className="text-xs text-gray-500 mb-2">Rating: {service.rating} ★</div>
                                                <button
                                                    onClick={() => handleManualBook(service)}
                                                    className="px-4 py-2 bg-white/10 text-white rounded-lg text-xs font-bold hover:bg-neon-blue hover:text-black transition-all"
                                                >
                                                    Book Now
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </>
                    ) : (
                        // History View
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                Booking History
                                <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-gray-400">{bookingHistory.length} items</span>
                            </h3>

                            {bookingHistory.length === 0 ? (
                                <div className="text-center py-20 text-gray-500 border-2 border-dashed border-white/5 rounded-2xl">
                                    <Ticket size={48} className="mx-auto mb-4 opacity-50" />
                                    <p>No past bookings found.</p>
                                    <button onClick={() => setActiveTab('search')} className="text-neon-blue hover:underline mt-2 text-sm">Book your first trip</button>
                                </div>
                            ) : (
                                bookingHistory.map(booking => (
                                    <motion.div
                                        key={booking.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between hover:bg-white/10 transition-colors"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-green-900/20 rounded-lg flex items-center justify-center text-green-500">
                                                <Check size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white text-md">{booking.serviceName}</h4>
                                                <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                                                    <span className="text-white">{booking.origin} → {booking.destination}</span>
                                                    <span>•</span>
                                                    <span>{booking.date}</span>
                                                    <span>•</span>
                                                    <span className="text-neon-purple">{booking.seats} Seats</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="text-right mr-4">
                                                <div className="text-lg font-bold text-white">₹{booking.price}</div>
                                                <div className="text-xs text-green-400">{booking.status}</div>
                                            </div>
                                            <button
                                                onClick={() => deleteBooking(booking.id)}
                                                className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                                title="Delete from history"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>,
        document.body
    );
}
