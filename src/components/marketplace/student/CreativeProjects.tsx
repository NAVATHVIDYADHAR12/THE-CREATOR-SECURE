"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sparkles, MessageCircle, ExternalLink, Filter, X, Plus, Upload, Edit } from "lucide-react";
import FloatingChatWidget from "@/components/FloatingChatWidget";

// Define Project Type Interface
interface Project {
    _id: string;
    title: string;
    studentName: string;
    college: string;
    description: string;
    price: string;
    tags: string[];
    imageUrl?: string;
    videoUrl?: string;
}

export default function CreativeProjects() {
    const [searchQuery, setSearchQuery] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    // Filter State
    const [showFilters, setShowFilters] = useState(false);
    const [activeFilters, setActiveFilters] = useState({
        keyword: "",
        college: "",
        student: "",
        tags: ""
    });

    // Upload Form State
    const [formData, setFormData] = useState({
        _id: "",
        title: "",
        studentName: "",
        college: "",
        description: "",
        price: "",
        tags: "",
        imageUrl: "",
        videoUrl: ""
    });

    const [activeChatPeer, setActiveChatPeer] = useState<any>(null);

    const [isUploading, setIsUploading] = useState(false);

    // Fetch Projects from API
    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const res = await fetch('/api/marketplace/projects');
            const data = await res.json();
            if (data.success) {
                setProjects(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch projects:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAISearch = async () => {
        if (!searchQuery.trim()) return;

        setIsAnalyzing(true);
        try {
            const res = await fetch('/api/marketplace/ai-search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: searchQuery })
            });
            const data = await res.json();

            if (data.success) {
                setProjects(data.data);
                setActiveFilters({ keyword: "", college: "", student: "", tags: "" });
            } else {
                alert(`AI Search Failed: ${data.error || "Unknown error"}`);
            }
        } catch (error: any) {
            console.error("AI Search failed:", error);
            alert("Search failed. Check console for details.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
                setFormData(prev => ({ ...prev, imageUrl: json.url }));
            } else {
                alert("Image upload failed");
            }
        } catch (error) {
            console.error("Upload error:", error);
            alert("Error uploading image");
        } finally {
            setIsUploading(false);
        }
    };

    const handleEdit = (project: Project) => {
        setFormData({
            _id: project._id,
            title: project.title,
            studentName: project.studentName,
            college: project.college,
            description: project.description,
            price: project.price,
            tags: project.tags.join(", "),
            imageUrl: project.imageUrl || "",
            videoUrl: project.videoUrl || ""
        });
        setIsUploadModalOpen(true);
    };

    const handleChat = (project: Project) => {
        setActiveChatPeer({
            name: project.studentName,
            image: `https://ui-avatars.com/api/?name=${project.studentName}&background=random`,
            role: "Student",
            id: project._id
        });
    };

    const handleUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                tags: formData.tags.split(',').map(t => t.trim()),
                // Use a default image if none provided
                imageUrl: formData.imageUrl || `https://source.unsplash.com/random/800x600/?${formData.tags.split(',')[0] || 'project'}`,
                videoUrl: formData.videoUrl
            };

            const isEdit = !!formData._id;
            const url = '/api/marketplace/projects';
            const method = isEdit ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                if (isEdit) {
                    setProjects(prev => prev.map(p => p._id === data.data._id ? data.data : p));
                    alert("Project Updated Successfully!");
                } else {
                    setProjects([data.data, ...projects]);
                    alert("Project Uploaded Successfully!");
                }
                setIsUploadModalOpen(false);
                setFormData({ _id: "", title: "", studentName: "", college: "", description: "", price: "", tags: "", imageUrl: "", videoUrl: "" });
            } else {
                alert(`Failed to ${isEdit ? "update" : "upload"} project.`);
            }

        } catch (error) {
            console.error("Upload error:", error);
            alert("An error occurred.");
        }
    };

    // Derived state for filtered projects
    const filteredProjects = projects.filter(project => {
        const matchesKeyword = activeFilters.keyword === "" ||
            project.title.toLowerCase().includes(activeFilters.keyword.toLowerCase()) ||
            project.description.toLowerCase().includes(activeFilters.keyword.toLowerCase());

        const matchesCollege = activeFilters.college === "" ||
            project.college.toLowerCase().includes(activeFilters.college.toLowerCase());

        const matchesStudent = activeFilters.student === "" ||
            project.studentName.toLowerCase().includes(activeFilters.student.toLowerCase());

        const matchesTags = activeFilters.tags === "" ||
            project.tags.some(tag => tag.toLowerCase().includes(activeFilters.tags.toLowerCase()));

        return matchesKeyword && matchesCollege && matchesStudent && matchesTags;
    });

    return (
        <div className="space-y-8 relative">

            <AnimatePresence>
                {activeChatPeer && (
                    <div className="fixed bottom-4 right-4 z-50">
                        <FloatingChatWidget
                            peer={activeChatPeer}
                            onClose={() => setActiveChatPeer(null)}
                            onMinimize={() => { }}
                            isMinimized={false}
                        />
                    </div>
                )}
            </AnimatePresence>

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
                                    {formData._id ? "Edit Project" : "Upload Project"}
                                </h3>
                                <button onClick={() => { setIsUploadModalOpen(false); setFormData({ _id: "", title: "", studentName: "", college: "", description: "", price: "", tags: "", imageUrl: "", videoUrl: "" }); }} className="text-gray-400 hover:text-white">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto custom-scrollbar">
                                <form onSubmit={handleUploadSubmit} className="space-y-4">
                                    {/* Image Upload Field */}
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Project Image</label>
                                        <div className="flex gap-4 items-center">
                                            {formData.imageUrl && (
                                                <img src={formData.imageUrl} alt="Preview" className="w-16 h-16 rounded object-cover border border-white/10" />
                                            )}
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white text-sm focus:border-neon-cyan outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-neon-cyan file:text-black hover:file:bg-cyan-400"
                                            />
                                        </div>
                                        {isUploading && <p className="text-xs text-neon-cyan mt-1">Uploading image...</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Project Title</label>
                                        <input required type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" placeholder="e.g. AI Study Assistant" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Student Name</label>
                                            <input required type="text" value={formData.studentName} onChange={e => setFormData({ ...formData, studentName: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">College</label>
                                            <input required type="text" value={formData.college} onChange={e => setFormData({ ...formData, college: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Description</label>
                                        <textarea required value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none h-24 resize-none" placeholder="Short description..." />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Price (e.g. 500 INR)</label>
                                            <input required type="text" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-400 mb-1">Tags (comma separated)</label>
                                            <input type="text" value={formData.tags} onChange={e => setFormData({ ...formData, tags: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" placeholder="React, AI, IoT" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Upload Video Demo URL or Upload Website URL</label>
                                        <input type="url" value={formData.videoUrl} onChange={e => setFormData({ ...formData, videoUrl: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:border-neon-cyan outline-none" placeholder="https://youtube.com/..." />
                                    </div>

                                    <button disabled={isUploading} type="submit" className="w-full bg-gradient-to-r from-neon-blue to-neon-cyan text-black font-bold py-3 rounded-lg hover:shadow-[0_0_20px_rgba(0,255,255,0.3)] transition-all disabled:opacity-50">
                                        {formData._id ? "Update Project" : "Upload Project"}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* AI Search Section */}
            <div className="bg-gradient-to-r from-purple-900/40 to-blue-900/40 p-8 rounded-3xl border border-white/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-white/[0.05] -z-10" />
                <div className="max-w-3xl mx-auto text-center space-y-6">
                    <h2 className="text-3xl font-bold text-white flex items-center justify-center gap-2">
                        <Sparkles className="text-yellow-400" />
                        Find Creative Solutions with AI
                    </h2>
                    <p className="text-gray-300">
                        Describe your problem statement or what you're looking for, and our AI will find the perfect student projects for you.
                    </p>

                    <div className="relative">
                        <textarea
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="e.g., I need a website for my college fest with event registration..."
                            className="w-full bg-black/50 border border-white/20 rounded-xl p-4 text-white focus:ring-2 focus:ring-neon-cyan focus:border-transparent outline-none min-h-[100px] resize-none"
                        />
                        <button
                            onClick={handleAISearch}
                            disabled={isAnalyzing}
                            className="absolute bottom-4 right-4 bg-gradient-to-r from-neon-purple to-neon-pink text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-50"
                        >
                            {isAnalyzing ? (
                                <>
                                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} />
                                    AI Analyze
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Upload & Filters Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h3 className="text-2xl font-bold text-white">Featured Projects ({projects.length})</h3>
                <div className="flex gap-4">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`px-4 py-2 rounded-lg transition flex items-center gap-2 border ${showFilters ? 'bg-white/20 border-white text-white' : 'bg-white/10 text-white border-transparent hover:bg-white/20'}`}
                    >
                        <Filter size={18} /> {showFilters ? "Close Filters" : "Filter"}
                    </button>
                    <button onClick={() => { setFormData({ _id: "", title: "", studentName: "", college: "", description: "", price: "", tags: "", imageUrl: "", videoUrl: "" }); setIsUploadModalOpen(true); }} className="px-6 py-2 bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 rounded-lg font-bold hover:bg-neon-cyan/30 transition flex items-center gap-2">
                        <Plus size={18} /> Upload Project
                    </button>
                </div>
            </div>

            {/* Filter Panel */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white/5 border border-white/10 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs text-gray-400 mb-1 ml-1">Title / Keyword</label>
                                <div className="bg-black/40 border border-white/10 rounded-lg flex items-center px-3 py-2">
                                    <Search size={16} className="text-gray-500 mr-2" />
                                    <input
                                        type="text"
                                        placeholder="Project Name..."
                                        value={activeFilters.keyword}
                                        onChange={(e) => setActiveFilters({ ...activeFilters, keyword: e.target.value })}
                                        className="bg-transparent border-none outline-none text-white text-sm w-full"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1 ml-1">College Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. BITS Pilani"
                                    value={activeFilters.college}
                                    onChange={(e) => setActiveFilters({ ...activeFilters, college: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-neon-cyan"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1 ml-1">Student Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Priya"
                                    value={activeFilters.student}
                                    onChange={(e) => setActiveFilters({ ...activeFilters, student: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-neon-cyan"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1 ml-1">Tags</label>
                                <input
                                    type="text"
                                    placeholder="e.g. React, IoT"
                                    value={activeFilters.tags}
                                    onChange={(e) => setActiveFilters({ ...activeFilters, tags: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-neon-cyan"
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Project Grid */}
            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-cyan"></div>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                    No projects found matching your filters. <br />
                    <button
                        onClick={() => setActiveFilters({ keyword: "", college: "", student: "", tags: "" })}
                        className="mt-4 text-neon-cyan underline hover:text-white"
                    >
                        Clear Filters
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <motion.div
                            key={project._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-neon-cyan/50 transition-all duration-300"
                        >
                            <div className="h-48 overflow-hidden relative bg-gray-900">

                                {/* Real Image Overlay if available (disabled for now as unsplash random is flaky) */}
                                <img
                                    src={project.imageUrl}
                                    alt={project.title}
                                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    onError={(e) => e.currentTarget.style.display = 'none'}
                                />


                                <div className="absolute top-2 right-2 flex gap-2">
                                    {/* Edit Button */}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleEdit(project); }}
                                        className="bg-black/60 backdrop-blur-md p-1.5 rounded-full text-white/80 hover:text-neon-cyan hover:bg-black/80 transition-colors"
                                        title="Edit Project"
                                    >
                                        <Edit size={14} className="rotate-0" />
                                    </button>

                                    <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-yellow-400 border border-yellow-400/30">
                                        {project.price}
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h4 className="text-xl font-bold text-white group-hover:text-neon-cyan transition-colors">{project.title}</h4>
                                        <p className="text-xs text-gray-400">{project.college}</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">
                                        {project.studentName.charAt(0)}
                                    </div>
                                </div>

                                {/* AI Match Badge */}
                                {(project as any).aiReason && (
                                    <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg p-2 mb-2">
                                        <div className="flex items-center gap-1 text-[10px] text-neon-purple font-bold mb-1">
                                            <Sparkles size={12} /> AI MATCH
                                        </div>
                                        <p className="text-xs text-gray-300">{(project as any).aiReason}</p>
                                    </div>
                                )}

                                <p className="text-sm text-gray-300 line-clamp-2">{project.description}</p>

                                <div className="flex flex-wrap gap-2">
                                    {project.tags.map(tag => (
                                        <span key={tag} className="text-xs px-2 py-1 bg-white/5 rounded-full text-gray-400">{tag}</span>
                                    ))}
                                </div>

                                <div className="pt-4 border-t border-white/10 flex gap-2">
                                    <button onClick={() => handleChat(project)} className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                                        <MessageCircle size={18} />
                                        Chat
                                    </button>
                                    <button onClick={() => window.open(project.videoUrl || '#', '_blank')} className="flex-1 bg-gradient-to-r from-neon-blue to-neon-cyan text-black py-2 rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                                        View
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
