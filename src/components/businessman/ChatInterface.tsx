"use client";

import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Trash2, Download, Phone, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
    id: number;
    text: string;
    sender: 'user' | 'other';
    time: string;
    deleted?: boolean;
}

export const ChatInterface = ({ user, onClose, onVideoStart }: any) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Load History
    useEffect(() => {
        const saved = localStorage.getItem(`biz_chat_${user.id}`);
        if (saved) {
            setMessages(JSON.parse(saved));
        } else {
            // Initial msg
            setMessages([{
                id: Date.now(),
                text: `Welcome to the secure line with ${user.name}.`,
                sender: 'other',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }
    }, [user.id]);

    // Auto Scroll
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isTyping]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const newMsg: Message = {
            id: Date.now(),
            text: inputText,
            sender: 'user',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        const updated = [...messages, newMsg];
        setMessages(updated);
        localStorage.setItem(`biz_chat_${user.id}`, JSON.stringify(updated));
        setInputText("");

        // Simulate typing and reply
        setIsTyping(true);
        setTimeout(() => {
            setIsTyping(false);
            const reply: Message = {
                id: Date.now() + 1,
                text: "I received your message. Let's discuss this further in a secure call.",
                sender: 'other',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            const withReply = [...updated, reply];
            setMessages(withReply);
            localStorage.setItem(`biz_chat_${user.id}`, JSON.stringify(withReply));
        }, 2000);
    };

    const handleDelete = (msgId: number) => {
        const updated = messages.map(m => m.id === msgId ? { ...m, deleted: true } : m);
        setMessages(updated);
        localStorage.setItem(`biz_chat_${user.id}`, JSON.stringify(updated));
    };

    const handleDownload = () => {
        const text = messages.filter(m => !m.deleted)
            .map(m => `[${m.time}] ${m.sender === 'user' ? 'Me' : user.name}: ${m.text}`)
            .join('\n');

        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat_history_${user.name.replace(/\s+/g, '_')}.txt`;
        a.click();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 text-white font-sans">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md bg-[#1a1f2e] border border-blue-500/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[700px]"
            >
                {/* Header */}
                <div className="p-4 bg-[#111625] border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-500 flex items-center justify-center font-bold text-lg">
                            {user.name[0]}
                        </div>
                        <div>
                            <h3 className="font-bold">{user.name}</h3>
                            <div className="flex items-center gap-1 text-xs text-green-400">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Online
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2 text-gray-400">
                        <button onClick={onVideoStart} className="p-2 hover:bg-white/10 rounded-full transition"><Video size={20} /></button>
                        <button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-full transition" title="Download History"><Download size={20} /></button>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition"><X size={20} /></button>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20" ref={scrollRef}>
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.deleted ? (
                                <div className="text-xs text-gray-600 italic border border-white/5 px-3 py-1 rounded-full">Message deleted</div>
                            ) : (
                                <div className={`group relative max-w-[80%] px-4 py-2 rounded-2xl text-sm ${msg.sender === 'user'
                                    ? 'bg-blue-600 text-white rounded-br-none'
                                    : 'bg-[#2a3040] text-gray-200 rounded-bl-none'
                                    }`}>
                                    <p>{msg.text}</p>
                                    <div className="flex justify-between items-center mt-1 opacity-50 text-[10px]">
                                        <span>{msg.time}</span>
                                        <button onClick={() => handleDelete(msg.id)} className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition ml-2">
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="bg-[#2a3040] px-4 py-3 rounded-2xl rounded-bl-none flex gap-1 items-center">
                                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="p-3 bg-[#111625] border-t border-white/5 flex gap-2">
                    <input
                        className="flex-1 bg-black/40 border border-white/10 rounded-full px-4 py-2 text-white focus:border-blue-500 outline-none text-sm"
                        placeholder="Type a secure message..."
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                    />
                    <button type="submit" className="p-2.5 bg-blue-600 text-white rounded-full hover:bg-blue-500 transition shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed" disabled={!inputText.trim()}>
                        <Send size={18} />
                    </button>
                </form>
            </motion.div>
        </div>
    );
};
