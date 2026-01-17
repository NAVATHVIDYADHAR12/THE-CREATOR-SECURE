"use client";

import React, { useState, useEffect, useRef } from "react";
import {
    Send, Paperclip, MoreVertical, Trash2, Download,
    Video, X, Check, FileText
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateResponse } from "@/lib/gemini";

interface Message {
    id: number;
    text: string;
    sender: 'user' | 'other';
    time: string;
    type?: 'text' | 'file';
    fileName?: string;
}

interface AdvancedChatProps {
    user: { id: string; name: string; avatar: string; role: string };
    onClose: () => void;
    onVideoStart: () => void;
}

export const AdvancedChat: React.FC<AdvancedChatProps> = ({ user, onClose, onVideoStart }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState("");
    const [showMenu, setShowMenu] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const STORAGE_KEY = `mentorship_chat_${user.id}`;

    // Load History
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            setMessages(JSON.parse(stored));
        } else {
            // Welcome message
            setMessages([{
                id: 1,
                text: `Connected securely with ${user.name}. DRM Active.`,
                sender: 'other',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }
    }, [user.id]);

    // Save History
    useEffect(() => {
        if (messages.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
        }
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, user.id]);


    // ... inside the component ...

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const userText = inputText;
        const newMessage: Message = {
            id: Date.now(),
            text: userText,
            sender: 'user',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const updatedMessages = [...messages, newMessage];
        setMessages(updatedMessages);
        setInputText("");

        try {
            // Prepare history for API (simplified)
            // We take the last 10 messages for context to avoid token limits
            const history = updatedMessages.slice(-10).map(m => ({
                role: m.sender,
                parts: [m.text]
            }));

            // Call Gemini API
            const aiResponseText = await generateResponse(userText, history);

            const reply: Message = {
                id: Date.now() + 1,
                text: aiResponseText,
                sender: 'other',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, reply]);

        } catch (error) {
            console.error("Chat Error:", error);
            const errorReply: Message = {
                id: Date.now() + 1,
                text: "Sorry, I couldn't connect to the AI service.",
                sender: 'other',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorReply]);
        }
    };

    const clearHistory = () => {
        if (confirm("Are you sure you want to delete all chat history? This cannot be undone.")) {
            localStorage.removeItem(STORAGE_KEY);
            setMessages([]);
            setShowMenu(false);
        }
    };

    const downloadChat = () => {
        const content = messages.map(m => `[${m.time}] ${m.sender === 'user' ? 'You' : user.name}: ${m.text}`).join('\n');
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat_transcript_${user.name}_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setShowMenu(false);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-4 right-4 w-96 h-[600px] bg-gray-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-40"
        >
            {/* Header */}
            <div className="bg-gray-800 p-4 flex justify-between items-center border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-800 rounded-full"></span>
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">{user.name}</h3>
                        <p className="text-xs text-gray-400">{user.role} • Secure</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={onVideoStart} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
                        <Video size={18} />
                    </button>
                    <div className="relative">
                        <button onClick={() => setShowMenu(!showMenu)} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
                            <MoreVertical size={18} />
                        </button>

                        {/* Dropdown Menu */}
                        {showMenu && (
                            <div className="absolute right-0 top-10 w-48 bg-gray-800 border border-white/10 rounded-xl shadow-xl py-2 z-50">
                                <button onClick={downloadChat} className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/5 flex items-center gap-2">
                                    <Download size={14} /> Download Transcript
                                </button>
                                <button onClick={clearHistory} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-2">
                                    <Trash2 size={14} /> Clear History
                                </button>
                            </div>
                        )}
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 mt-20">
                        <p>No messages yet. Start the conversation!</p>
                    </div>
                )}
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl px-4 py-2 ${msg.sender === 'user'
                            ? 'bg-purple-600 text-white rounded-br-none'
                            : 'bg-gray-800 text-gray-200 rounded-bl-none'
                            }`}>
                            <p className="text-sm">{msg.text}</p>
                            <span className="text-[10px] opacity-50 block text-right mt-1">{msg.time}</span>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-gray-800 border-t border-white/5">
                <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-white/10 rounded-full text-gray-400 transition-colors">
                        <Paperclip size={20} />
                    </button>
                    <input
                        type="text"
                        placeholder="Type a secure message..."
                        className="flex-1 bg-black/20 border border-white/10 rounded-full px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <button
                        onClick={handleSend}
                        className="p-2 bg-purple-600 hover:bg-purple-500 rounded-full text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!inputText.trim()}
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};
