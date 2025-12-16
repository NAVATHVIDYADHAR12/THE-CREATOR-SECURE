"use client";

import { useState } from "react";
import { Bot, X, Send, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AIBotProps {
    context?: any;
}

export default function AIBot({ context }: AIBotProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: "bot", text: "Hi! I'm your AI assistant. I can help you find events, teammates, or manage your schedule. How can I help you today?" }
    ]);
    const [input, setInput] = useState("");

    const handleSend = () => {
        if (!input.trim()) return;
        setMessages(prev => [...prev, { role: "user", text: input }]);
        setInput("");

        // Simulate bot response with context awareness
        setTimeout(() => {
            let response = "I'm processing your request... (This is a demo)";
            const lowerInput = input.toLowerCase();

            // Simple Keyword Matching for specific profile queries
            // In a real app, send `context` + `input` to an LLM API
            if (context && (lowerInput.includes("certificate") || lowerInput.includes("achievement") || lowerInput.includes("learned"))) {
                const certCount = context.certificates?.length || 0;
                if (certCount > 0) {
                    response = `I see you have ${certCount} certificates! Specifically: ${context.certificates.map((c: any) => c.title).join(", ")}. \n\nOne notable achievement: ${context.certificates[0].description || "Completed " + context.certificates[0].title}.`;
                } else {
                    response = "You haven't uploaded any certificates yet. You can add them in the Profile section!";
                }
            } else if (context && (lowerInput.includes("rank") || lowerInput.includes("stat"))) {
                response = `You are currently Rank #${context.user?.stats?.rank || "N/A"} with a rating of ${context.user?.stats?.rating || "N/A"}. Keep it up!`;
            }

            setMessages(prev => [...prev, { role: "bot", text: response }]);
        }, 1000);
    };

    return (
        <>
            <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 w-14 h-14 bg-neon-blue rounded-full flex items-center justify-center shadow-lg shadow-neon-blue/20 z-50 hover:bg-neon-cyan transition-colors"
            >
                <Bot className="w-8 h-8 text-black" />
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="fixed bottom-24 right-8 w-80 md:w-96 h-[500px] bg-black/90 border border-neon-blue/30 rounded-2xl shadow-2xl backdrop-blur-xl z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-neon-blue/20 flex items-center justify-center">
                                    <Bot className="w-5 h-5 text-neon-blue" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">AI Assistant</h3>
                                    <p className="text-xs text-neon-cyan">Online • Agentic Mode</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1 hover:bg-white/10 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-400" />
                            </button>
                        </div>

                        {/* Chat Area */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === "user"
                                            ? "bg-neon-blue text-black rounded-tr-none"
                                            : "bg-white/10 text-gray-200 rounded-tl-none"
                                            }`}
                                    >
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-white/10 bg-white/5">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={(e) => e.key === "Enter" && handleSend()}
                                    placeholder="Ask anything..."
                                    className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-neon-blue/50"
                                />
                                <button className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors">
                                    <Mic className="w-5 h-5 text-neon-cyan" />
                                </button>
                                <button
                                    onClick={handleSend}
                                    className="p-2 bg-neon-blue rounded-xl hover:bg-neon-cyan transition-colors"
                                >
                                    <Send className="w-5 h-5 text-black" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
