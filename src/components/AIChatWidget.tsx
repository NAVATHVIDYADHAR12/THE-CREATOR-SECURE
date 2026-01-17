"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, Send, Loader2 } from "lucide-react";
import { knowledgeBase, QAItem } from "@/data/chatbotKnowledge";

export default function AIChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input;
        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
        setIsLoading(true);

        // Simulate network delay
        setTimeout(() => {
            const response = findBestMatch(userMessage);
            setMessages((prev) => [
                ...prev,
                { role: "ai", content: response },
            ]);
            setIsLoading(false);
        }, 1000);
    };

    // Simple keyword matching helper
    const findBestMatch = (input: string): string => {
        const lowerInput = input.toLowerCase();

        // Direct matches with keywords
        let bestMatch = {
            item: null as QAItem | null,
            score: 0
        };

        knowledgeBase.forEach(item => {
            let score = 0;
            // Check keywords
            item.keywords.forEach(keyword => {
                if (lowerInput.includes(keyword.toLowerCase())) {
                    score += 2; // Keywords are worth more
                }
            });

            // Check word overlaps in question
            const questionWords = item.question.toLowerCase().split(' ');
            questionWords.forEach(word => {
                if (word.length > 3 && lowerInput.includes(word)) {
                    score += 1;
                }
            });

            if (score > bestMatch.score) {
                bestMatch = { item, score };
            }
        });

        if (bestMatch.score > 1 && bestMatch.item) {
            return bestMatch.item.answer;
        }

        // Default fallback
        return "I can help you with questions about ConnectSphere, events, tokens, or security. Could you please rephrase that?";
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 right-6 p-4 rounded-full bg-neon-blue text-black shadow-[0_0_20px_rgba(0,243,255,0.5)] hover:scale-110 transition-transform z-50 ${isOpen ? "hidden" : "flex"
                    }`}
            >
                <Bot size={24} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="fixed bottom-6 right-6 w-96 h-[500px] bg-black/90 backdrop-blur-xl border border-neon-blue/30 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-neon-blue/10">
                            <div className="flex items-center gap-2">
                                <Bot className="text-neon-cyan" size={20} />
                                <h3 className="font-bold text-white">AI Assistant</h3>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.length === 0 && (
                                <div className="text-center text-gray-500 mt-10">
                                    <p>Ask me anything about events, projects, or mentorship!</p>
                                </div>
                            )}
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"
                                        }`}
                                >
                                    <div
                                        className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === "user"
                                            ? "bg-neon-blue text-black rounded-br-none"
                                            : "bg-white/10 text-white rounded-bl-none"
                                            }`}
                                    >
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white/10 p-3 rounded-lg rounded-bl-none">
                                        <Loader2 className="w-4 h-4 animate-spin text-neon-cyan" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSubmit} className="p-4 border-t border-white/10">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-neon-blue outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="p-2 bg-neon-blue text-black rounded-lg hover:bg-neon-cyan transition-colors disabled:opacity-50"
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
