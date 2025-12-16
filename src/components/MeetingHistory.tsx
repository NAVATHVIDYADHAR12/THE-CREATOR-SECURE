import React, { useState } from "react";
import { Play, FileText, Trash2, Clock, Calendar, Download, MessageSquare, Video } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface MeetingHistoryProps {
    recordings: any[];
    chatLogs: any[];
    onDeleteRecording: (id: number) => void;
    onDeleteChat: (id: number) => void;
}

export default function MeetingHistory({ recordings, chatLogs, onDeleteRecording, onDeleteChat }: MeetingHistoryProps) {
    const [activeTab, setActiveTab] = useState<"recordings" | "chats">("recordings");

    const handleDownloadRecording = (title: string) => {
        // Simulate video download with a dummy text file renamed as mp4 for "video" effect
        const element = document.createElement("a");
        const file = new Blob([`Mock Video Content for ${title}\n\n[End of Recording]`], { type: 'video/mp4' });
        element.href = URL.createObjectURL(file);
        element.download = `${title.replace(/\s+/g, '_')}_recording.mp4`;
        document.body.appendChild(element); // Required for this to work in FireFox
        element.click();
        document.body.removeChild(element);
    };

    const handleDownloadChat = (title: string) => {
        const element = document.createElement("a");
        const file = new Blob([`Chat Log for ${title}\n\n[Start of Chat]\n- User: Hello\n- Peer: Hi there!\n[End of Chat]`], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${title.replace(/\s+/g, '_')}_chat.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    return (
        <div className="w-full">
            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-white/10">
                <button
                    onClick={() => setActiveTab("recordings")}
                    className={`pb-3 px-4 font-bold text-sm transition-colors relative ${activeTab === "recordings" ? "text-neon-blue" : "text-gray-400 hover:text-white"
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <Video className="w-4 h-4" />
                        Recordings
                    </div>
                    {activeTab === "recordings" && (
                        <motion.div layoutId="activeTabHistory" className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-blue" />
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("chats")}
                    className={`pb-3 px-4 font-bold text-sm transition-colors relative ${activeTab === "chats" ? "text-neon-cyan" : "text-gray-400 hover:text-white"
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Chat Logs
                    </div>
                    {activeTab === "chats" && (
                        <motion.div layoutId="activeTabHistory" className="absolute bottom-0 left-0 right-0 h-0.5 bg-neon-cyan" />
                    )}
                </button>
            </div>

            {/* Content */}
            <div className="space-y-4">
                <AnimatePresence mode="wait">
                    {activeTab === "recordings" ? (
                        <motion.div
                            key="recordings"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-4"
                        >
                            {recordings.length === 0 ? (
                                <div className="text-center py-12 text-gray-500 bg-white/5 rounded-xl border border-white/5">
                                    No recordings found.
                                </div>
                            ) : (
                                recordings.map(rec => (
                                    <div key={rec.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between hover:border-neon-blue/30 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-black/50 rounded-lg flex items-center justify-center border border-white/10">
                                                <Play className="w-5 h-5 text-neon-blue" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-white text-sm">{rec.title}</h3>
                                                <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                                                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {rec.date}</span>
                                                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {rec.duration}</span>
                                                    <span>{rec.size}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => handleDownloadRecording(rec.title)}
                                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-neon-blue transition-colors"
                                                title="Download"
                                            >
                                                <Download className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => onDeleteRecording(rec.id)}
                                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="chats"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-4"
                        >
                            {chatLogs.length === 0 ? (
                                <div className="text-center py-12 text-gray-500 bg-white/5 rounded-xl border border-white/5">
                                    No chat logs found.
                                </div>
                            ) : (
                                chatLogs.map(log => (
                                    <div key={log.id} className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between hover:border-neon-cyan/30 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-black/50 rounded-lg flex items-center justify-center border border-white/10">
                                                <FileText className="w-5 h-5 text-neon-cyan" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-white text-sm">{log.title}</h3>
                                                <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                                                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {log.date}</span>
                                                    <span>{log.messages} messages</span>
                                                    <span>with {log.participants[0]}...</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => handleDownloadChat(log.title)}
                                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"
                                                title="Download Transcript"
                                            >
                                                <Download className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => onDeleteChat(log.id)}
                                                className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
