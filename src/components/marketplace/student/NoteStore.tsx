"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, FileText, Download, Filter, Book, StickyNote, Plus, Upload, X, Image as ImageIcon } from "lucide-react";

interface Note {
    _id: string;
    title: string;
    type: string;
    author: string;
    college: string;
    course: string;
    year: string;
    price: string;
    rating: number;
    description: string;
    previewUrl?: string; // Cover image
    fileUrl?: string; // Actual file
    createdAt?: string;
}

export default function NoteStore() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Filter State
    const [selectedCollege, setSelectedCollege] = useState("");
    const [selectedCourse, setSelectedCourse] = useState("");
    const [selectedYear, setSelectedYear] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const [walletBalance, setWalletBalance] = useState(0);

    // Form State
    const [formData, setFormData] = useState({
        title: "",
        type: "Full Notes",
        author: "",
        college: "",
        course: "",
        year: "", // e.g., "1st Year"
        price: "",
        description: "",
        previewUrl: "",
        fileUrl: ""
    });

    useEffect(() => {
        fetchNotes();
        loadWalletBalance();
        // Listen for storage updates (in case wallet changes in another tab)
        window.addEventListener('storage', loadWalletBalance);
        return () => window.removeEventListener('storage', loadWalletBalance);
    }, []);

    const loadWalletBalance = () => {
        const savedData = localStorage.getItem('wallet_data');
        if (savedData) {
            const parsed = JSON.parse(savedData);
            setWalletBalance(parsed.balance || 0);
        }
    };

    const handleBuy = (note: Note) => {
        const price = Number(note.price);
        const savedData = localStorage.getItem('wallet_data');

        if (!savedData) {
            alert("Please verify your wallet setup first.");
            return;
        }

        const wallet = JSON.parse(savedData);
        if (wallet.balance >= price) {
            // Deduct Balance
            wallet.balance -= price;

            // Add Transaction
            wallet.transactions.unshift({
                id: Date.now(),
                type: "debit",
                title: `Purchased: ${note.title}`,
                date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                amount: price,
                status: "Completed"
            });

            // Save updates
            localStorage.setItem('wallet_data', JSON.stringify(wallet));
            setWalletBalance(wallet.balance);

            // User Feedback
            alert("Purchase Successful! Downloading file...");

            // Trigger Download
            if (note.fileUrl) {
                window.open(note.fileUrl, '_blank');
            } else {
                alert("Error: File URL not found.");
            }
        } else {
            alert("Insufficient Wallet Balance!");
        }
    };

    const fetchNotes = async () => {
        try {
            const res = await fetch('/api/marketplace/notes');
            const data = await res.json();
            if (data.success) {
                setNotes(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch notes:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: 'previewUrl' | 'fileUrl') => {
        if (!e.target.files?.[0]) return;

        setIsUploading(true);
        const file = e.target.files[0];
        const data = new FormData();
        data.append("file", file);

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: data
            });
            const json = await res.json();

            if (json.success) {
                setFormData(prev => ({ ...prev, [field]: json.url }));
            } else {
                alert("File upload failed");
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("Error uploading file");
        } finally {
            setIsUploading(false);
        }
    };

    const handleUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (!formData.fileUrl) {
                alert("Please upload the note file (PDF/Doc).");
                return;
            }

            const res = await fetch('/api/marketplace/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();
            if (data.success) {
                setNotes([data.data, ...notes]);
                alert("Note Uploaded Successfully!");
                setIsUploadModalOpen(false);
                setFormData({
                    title: "", type: "Full Notes", author: "", college: "", course: "", year: "", price: "", description: "", previewUrl: "", fileUrl: ""
                });
            } else {
                alert("Failed to upload note.");
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("An error occurred.");
        }
    };

    const openUploadModal = (type: string) => {
        setFormData(prev => ({ ...prev, type }));
        setIsUploadModalOpen(true);
    };

    // Derived state for filtered notes
    const filteredNotes = notes.filter(note => {
        const matchesSearch = searchQuery === "" ||
            note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            note.author.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCollege = selectedCollege === "" || note.college.includes(selectedCollege);
        const matchesCourse = selectedCourse === "" || note.course.includes(selectedCourse);

        // Simple year check - assuming stored as "1st Year" etc.
        const matchesYear = selectedYear === "" || note.year.includes(selectedYear);

        return matchesSearch && matchesCollege && matchesCourse && matchesYear;
    });

    return (
        <div className="flex flex-col lg:flex-row gap-8 relative">

            {/* Upload Modal */}
            <AnimatePresence>
                {isUploadModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-[#0a0a0a] border border-white/20 rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 border-b border-white/10 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <Upload size={20} className="text-neon-cyan" />
                                    Sell Your Notes
                                </h3>
                                <button onClick={() => setIsUploadModalOpen(false)} className="text-gray-400 hover:text-white">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto custom-scrollbar">
                                <form onSubmit={handleUploadSubmit} className="space-y-4">

                                    {/* File Uploads */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Cover Image (Optional)</label>
                                            <div className="flex items-center gap-2">
                                                {formData.previewUrl ? (
                                                    <img src={formData.previewUrl} alt="Preview" className="w-10 h-10 rounded object-cover border border-white/10" />
                                                ) : <ImageIcon size={20} className="text-gray-600" />}
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => handleFileChange(e, 'previewUrl')}
                                                    className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:bg-white/10 file:text-white hover:file:bg-white/20"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Note File (PDF) *</label>
                                            <div className="flex items-center gap-2">
                                                {formData.fileUrl ? <FileText size={20} className="text-neon-green" /> : <FileText size={20} className="text-gray-600" />}
                                                <input
                                                    type="file"
                                                    accept=".pdf,.doc,.docx"
                                                    required={!formData.fileUrl} // Required only if not currently uploaded
                                                    onChange={(e) => handleFileChange(e, 'fileUrl')}
                                                    className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:bg-neon-cyan/20 file:text-neon-cyan hover:file:bg-neon-cyan/30"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Title</label>
                                        <input required type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" placeholder="e.g. Data Structures Notes" />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Type</label>
                                            <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none">
                                                <option value="Full Notes">Full Notes</option>
                                                <option value="Question Paper">Question Paper</option>
                                                <option value="Summary">Summary / Cheat Sheet</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Price (INR)</label>
                                            <input required type="number" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Your Name</label>
                                            <input required type="text" value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">College</label>
                                            <input required type="text" value={formData.college} onChange={e => setFormData({ ...formData, college: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Course / Stream</label>
                                            <select required value={formData.course} onChange={e => setFormData({ ...formData, course: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none">
                                                <option value="">Select Stream</option>
                                                <option value="CSE">B.Tech CSE</option>
                                                <option value="ECE">B.Tech ECE</option>
                                                <option value="EEE">B.Tech EEE</option>
                                                <option value="MECH">B.Tech Mechanical</option>
                                                <option value="CIVIL">B.Tech Civil</option>
                                                <option value="B.Sc">B.Sc / M.Sc</option>
                                                <option value="BBA">BBA / MBA</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Year</label>
                                            <select required value={formData.year} onChange={e => setFormData({ ...formData, year: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none">
                                                <option value="">Select Year</option>
                                                <option value="1st Year">1st Year</option>
                                                <option value="2nd Year">2nd Year</option>
                                                <option value="3rd Year">3rd Year</option>
                                                <option value="4th Year">4th Year</option>
                                                <option value="5th Year">5th Year / Alumni</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Description</label>
                                        <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none h-20 resize-none" placeholder="Topics covered..." />
                                    </div>

                                    <button disabled={isUploading} type="submit" className="w-full bg-gradient-to-r from-neon-blue to-neon-cyan text-black font-bold py-3 rounded-lg hover:shadow-[0_0_20px_rgba(0,255,255,0.3)] transition-all disabled:opacity-50">
                                        Upload Note
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>


            {/* Sidebar Filters */}
            <div className="w-full lg:w-1/4 space-y-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                    <div className="flex items-center gap-2 mb-6 text-neon-cyan">
                        <Filter size={20} />
                        <h3 className="font-bold text-lg">Filters</h3>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">College</label>
                            <select value={selectedCollege} onChange={e => setSelectedCollege(e.target.value)} className="w-full bg-black/50 border border-white/20 rounded-lg p-2 text-white outline-none focus:border-neon-cyan">
                                <option value="">All Colleges</option>
                                <option value="IIT">IITs</option>
                                <option value="NIT">NITs</option>
                                <option value="Private">Private Universities</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Course / Stream</label>
                            <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} className="w-full bg-black/50 border border-white/20 rounded-lg p-2 text-white outline-none focus:border-neon-cyan">
                                <option value="">All Courses</option>
                                <option value="CSE">B.Tech CSE</option>
                                <option value="ECE">B.Tech ECE</option>
                                <option value="EEE">B.Tech EEE</option>
                                <option value="MECH">B.Tech Mechanical</option>
                                <option value="CIVIL">B.Tech Civil</option>
                                <option value="B.Sc">B.Sc / M.Sc</option>
                                <option value="BBA">BBA / MBA</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Year</label>
                            <div className="grid grid-cols-2 gap-2">
                                {["1st", "2nd", "3rd", "4th"].map(y => (
                                    <label key={y} className="flex items-center gap-2 cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="year"
                                            checked={selectedYear === `${y} Year`}
                                            onChange={() => setSelectedYear(`${y} Year`)}
                                            className="form-radio bg-transparent border-white/30 text-neon-cyan focus:ring-0"
                                        />
                                        <span className="text-sm text-gray-300 group-hover:text-white">{y}</span>
                                    </label>
                                ))}
                            </div>
                            {selectedYear && <button onClick={() => setSelectedYear("")} className="text-xs text-red-400 mt-2 hover:underline">Clear Year</button>}
                        </div>

                        {/* Upload Button in Sidebar for visibility */}
                        <div className="space-y-3">
                            <button onClick={() => openUploadModal('Full Notes')} className="w-full bg-neon-cyan/20 text-neon-cyan py-3 rounded-lg font-bold border border-neon-cyan/50 hover:bg-neon-cyan/30 transition flex items-center justify-center gap-2">
                                <Plus size={18} /> Sell Notes
                            </button>

                            <button onClick={() => openUploadModal('Question Paper')} className="w-full bg-neon-purple/20 text-neon-purple py-3 rounded-lg font-bold border border-neon-purple/50 hover:bg-neon-purple/30 transition flex items-center justify-center gap-2">
                                <FileText size={18} /> Sell Question Paper
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
                    <div className="flex items-center gap-4 flex-1">
                        <Search className="text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by Subject, Topic, or Author..."
                            className="bg-transparent text-white outline-none flex-1 placeholder-gray-500"
                        />
                    </div>
                    <div className="text-right hidden sm:block">
                        <p className="text-xs text-gray-400">Wallet Balance</p>
                        <p className="font-mono text-neon-green font-bold">₹{walletBalance.toLocaleString()}</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-cyan"></div>
                    </div>
                ) : filteredNotes.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">
                        No notes found matching your criteria.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredNotes.map((item) => (
                            <motion.div
                                key={item._id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-black/30 border border-white/10 rounded-xl p-4 hover:border-white/30 transition-all group flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${item.type === 'Full Notes' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
                                            {item.type}
                                        </span>
                                        <div className="flex items-center gap-1 text-yellow-400 text-xs">
                                            ★ {item.rating}
                                        </div>
                                    </div>
                                    <h4 className="text-lg font-bold text-white mb-1 group-hover:text-neon-cyan transition-colors">{item.title}</h4>

                                    {/* Preview Image if available */}
                                    {item.previewUrl && (
                                        <div className="w-full h-32 mb-3 rounded-lg overflow-hidden relative">
                                            <img src={item.previewUrl} alt={item.title} className="w-full h-full object-cover" />
                                        </div>
                                    )}

                                    <div className="text-sm text-gray-400 mb-4 space-y-1">
                                        <p className="flex items-center gap-2"><Book size={14} /> {item.course} • {item.year}</p>
                                        <p className="flex items-center gap-2"><StickyNote size={14} /> {item.college}</p>
                                        <p className="text-xs text-gray-500">By {item.author}</p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                                    <span className="text-xl font-bold text-white">₹{item.price}</span>
                                    <button onClick={() => handleBuy(item)} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors font-medium text-sm">
                                        <Download size={16} />
                                        Buy & Download
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
