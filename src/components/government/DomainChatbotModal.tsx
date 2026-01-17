"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Bot, User, Loader2, Sparkles } from "lucide-react";

interface Message {
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
}

interface DomainChatbotModalProps {
    isOpen: boolean;
    onClose: () => void;
    domain: {
        id: string;
        label: string;
        color: string;
        description: string;
        sampleQuestions: string[];
    };
}

export default function DomainChatbotModal({ isOpen, onClose, domain }: DomainChatbotModalProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Focus input when modal opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            // Add welcome message
            if (messages.length === 0) {
                setMessages([{
                    role: "assistant",
                    content: `Hello! I'm your ${domain.label} assistant. I can help you with questions about ${domain.description}. What would you like to know?`,
                    timestamp: new Date(),
                }]);
            }
        }
    }, [isOpen, domain]);

    // Reset messages when domain changes
    useEffect(() => {
        setMessages([{
            role: "assistant",
            content: `Hello! I'm your ${domain.label} assistant. I can help you with questions about ${domain.description}. What would you like to know?`,
            timestamp: new Date(),
        }]);
    }, [domain.id]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            role: "user",
            content: input.trim(),
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/gov-chatbot", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMessage.content,
                    domain: domain.id,
                    history: messages.slice(-6).map(m => ({
                        role: m.role,
                        content: m.content,
                    })),
                }),
            });

            if (!response.ok) throw new Error("Failed to get response");

            const data = await response.json();

            setMessages(prev => [...prev, {
                role: "assistant",
                content: data.response,
                timestamp: new Date(),
            }]);
        } catch (error) {
            setMessages(prev => [...prev, {
                role: "assistant",
                content: "I apologize, but I encountered an error. Please try again.",
                timestamp: new Date(),
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSampleQuestion = (question: string) => {
        setInput(question);
        inputRef.current?.focus();
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="relative w-full max-w-2xl h-[80vh] bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className={`px-6 py-4 border-b border-white/10 bg-gradient-to-r ${domain.color} bg-opacity-20`}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${domain.color} flex items-center justify-center`}>
                                    <Bot className="text-white" size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-white">{domain.label} Assistant</h2>
                                    <p className="text-xs text-gray-400">AI-powered government services helper</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            >
                                <X className="text-gray-400 hover:text-white" size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Sample Questions (shown when no user messages yet) */}
                    {messages.length <= 1 && (
                        <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                            <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                                <Sparkles size={12} /> Try asking:
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {domain.sampleQuestions.map((q, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleSampleQuestion(q)}
                                        className="text-xs px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-gray-300 hover:bg-white/10 hover:border-white/20 transition-all"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Messages Container */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {messages.map((message, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div className={`flex gap-3 max-w-[85%] ${message.role === "user" ? "flex-row-reverse" : ""}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${message.role === "user"
                                            ? "bg-neon-purple/30"
                                            : `bg-gradient-to-br ${domain.color}`
                                        }`}>
                                        {message.role === "user"
                                            ? <User size={16} className="text-neon-purple" />
                                            : <Bot size={16} className="text-white" />
                                        }
                                    </div>
                                    <div className={`px-4 py-3 rounded-2xl ${message.role === "user"
                                            ? "bg-neon-purple/20 border border-neon-purple/30 text-white"
                                            : "bg-white/5 border border-white/10 text-gray-200"
                                        }`}>
                                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                                        <p className="text-[10px] text-gray-500 mt-1">
                                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        {isLoading && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex justify-start"
                            >
                                <div className="flex gap-3 max-w-[85%]">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br ${domain.color}`}>
                                        <Bot size={16} className="text-white" />
                                    </div>
                                    <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
                                        <div className="flex items-center gap-2">
                                            <Loader2 size={16} className="text-neon-cyan animate-spin" />
                                            <span className="text-sm text-gray-400">Thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="px-6 py-4 border-t border-white/10 bg-black/50">
                        <div className="flex gap-3">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder={`Ask about ${domain.label.toLowerCase()}...`}
                                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan/50 focus:ring-1 focus:ring-neon-cyan/30 transition-all"
                                disabled={isLoading}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isLoading}
                                className={`px-4 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${input.trim() && !isLoading
                                        ? `bg-gradient-to-r ${domain.color} text-white hover:opacity-90`
                                        : "bg-white/5 text-gray-500 cursor-not-allowed"
                                    }`}
                            >
                                <Send size={18} />
                            </button>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-2 text-center">
                            Powered by AI • Answers are for informational purposes only
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
