import React, { useState, useEffect, useRef } from "react";
import { X, Minimize2, Maximize2, Send, Paperclip, MoreVertical, Sparkles, UserPlus, Video, Check, CheckCheck, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Peer {
    name: string;
    image: string;
    role: string;
    id?: number; // Optional for compatibility
}

interface FloatingChatWidgetProps {
    peer: Peer;
    onClose: () => void;
    onMinimize: () => void;
    isMinimized: boolean;
    onSaveChat?: (chatData: any) => void;
}

interface Message {
    id: number;
    text: string;
    sender: "me" | "them";
    isAiSummary?: boolean;
    timestamp: string;
    status: "sent" | "delivered" | "read";
    liked: boolean;
}

export default function FloatingChatWidget({ peer, onClose, onMinimize, isMinimized, onSaveChat }: FloatingChatWidgetProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 1,
            text: "AI Summary: You both share an interest in AI Ethics and React. Use this as a starting point!",
            sender: "them",
            isAiSummary: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: "read",
            liked: false
        }
    ]);
    const [inputValue, setInputValue] = useState("");
    const [size, setSize] = useState({ width: 320, height: 450 });
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const widgetRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, size, isMinimized]);

    // Resize Implementation
    const startResize = (direction: 'top' | 'left' | 'corner', e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const startW = size.width;
        const startH = size.height;

        const onMouseMove = (moveEvent: MouseEvent) => {
            let newW = startW;
            let newH = startH;
            if (direction === 'top') {
                newH = Math.max(300, startH + (startY - moveEvent.clientY));
            }
            if (direction === 'left') { // Dragging left side means increasing width to left? 
                // Since fixed to right-4, increasing width expands to left.
                // startW + (startX - moveEvent.clientX)
                newW = Math.max(280, startW + (startX - moveEvent.clientX));
            }
            setSize({ width: newW, height: newH });
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };


    const handleSend = () => {
        if (!inputValue.trim()) return;
        const msgId = Date.now();
        setMessages([...messages, {
            id: msgId,
            text: inputValue,
            sender: "me",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: "sent",
            liked: false
        }]);
        setInputValue("");

        // Mock statuses
        setTimeout(() => updateMessageStatus(msgId, "delivered"), 1000);
        setTimeout(() => updateMessageStatus(msgId, "read"), 2000);

        // Mock reply
        setTimeout(() => {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: "That sounds great! I'd love to discuss more.",
                sender: "them",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                status: "read",
                liked: false
            }]);
        }, 2500);
    };

    const updateMessageStatus = (id: number, status: "sent" | "delivered" | "read") => {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    };

    const toggleLike = (id: number) => {
        setMessages(prev => prev.map(m => m.id === id ? { ...m, liked: !m.liked } : m));
    };

    if (isMinimized) {
        return (
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-64 bg-[#111] border border-white/10 rounded-t-xl overflow-hidden shadow-2xl cursor-pointer hover:bg-[#1a1a1a] transition-colors"
                onClick={onMinimize}
            >
                <div className="p-3 flex items-center justify-between border-b border-white/5">
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <img src={peer.image} alt={peer.name} className="w-8 h-8 rounded-full object-cover" />
                            {/* Online indicator */}
                            <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-black"></div>
                        </div>
                        <span className="font-bold text-sm text-white truncate">{peer.name}</span>
                    </div>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onSaveChat && messages.length > 1) {
                                onSaveChat({
                                    title: `Chat with ${peer.name}`,
                                    date: new Date().toLocaleDateString(),
                                    messages: messages.length,
                                    participants: [peer.name, "You"]
                                });
                            }
                            onClose();
                        }}
                        className="p-1 hover:bg-white/10 rounded-full"
                    >
                        <X className="w-4 h-4 text-gray-400" />
                    </button>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.95 }}
            animate={{
                y: 0,
                opacity: 1,
                scale: 1,
                width: size.width,
                height: size.height
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative bg-[#111] border border-white/10 rounded-t-xl shadow-2xl flex flex-col overflow-hidden max-w-[90vw]"
            ref={widgetRef}
        >
            {/* Resize Handle (Top) */}
            <div
                className="absolute top-0 left-0 right-0 h-2 cursor-ns-resize hover:bg-neon-blue/20 z-50 transition-colors"
                onMouseDown={(e) => startResize('top', e)}
            />



            {/* Header */}
            <div
                className="p-3 bg-white/5 border-b border-white/10 flex items-center justify-between cursor-pointer select-none"
                onClick={onMinimize} // Click header to minimize
            >
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <img src={peer.image} alt={peer.name} className="w-10 h-10 rounded-full object-cover" />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black"></div>
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-sm">{peer.name}</h4>
                        <p className="text-[10px] text-neon-blue flex items-center gap-1">
                            Online <span className="w-1 h-1 bg-neon-blue rounded-full animate-pulse" />
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); /* Add to meet logic */ }}
                        className="p-1.5 hover:bg-white/10 rounded-full text-neon-purple transition-colors"
                        title="Add to Team/Meet"
                    >
                        <UserPlus className="w-4 h-4" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); setSize({ width: 320, height: 450 }); }}
                        className="p-1.5 hover:bg-white/10 rounded-full text-gray-400"
                        title="Reset Size"
                    >
                        <Minimize2 className="w-4 h-4" />
                    </button>
                    {/* "Cut" Option User Requested */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onSaveChat && messages.length > 1) {
                                onSaveChat({
                                    title: `Chat with ${peer.name}`,
                                    date: new Date().toLocaleDateString(),
                                    messages: messages.length,
                                    participants: [peer.name, "You"]
                                });
                            }
                            onClose();
                        }}
                        className="p-1.5 hover:bg-red-500/20 hover:text-red-500 rounded-full text-gray-400 transition-colors"
                        title="Close Chat"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20 custom-scrollbar">
                {messages.map((msg) => (
                    <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex flex-col ${msg.sender === "me" ? "items-end" : "items-start"}`}
                    >
                        {msg.isAiSummary ? (
                            <div className="w-full bg-neon-purple/10 border border-neon-purple/30 rounded-xl p-3 mb-2">
                                <div className="flex items-center gap-2 mb-1">
                                    <Sparkles className="w-3 h-3 text-neon-purple" />
                                    <span className="text-[10px] uppercase font-bold text-neon-purple">AI Context</span>
                                </div>
                                <p className="text-xs text-gray-300">{msg.text}</p>
                            </div>
                        ) : (
                            <div className="group relative max-w-[85%]">
                                <div
                                    onDoubleClick={() => toggleLike(msg.id)}
                                    className={`relative z-10 rounded-2xl px-4 py-2 text-sm shadow-sm ${msg.sender === "me"
                                        ? "bg-neon-blue text-black rounded-tr-none"
                                        : "bg-[#222] text-white rounded-tl-none border border-white/5"
                                        }`}
                                >
                                    {msg.text}

                                    {/* Message Info (Time + Ticks) */}
                                    <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] opacity-70 ${msg.sender === "me" ? "text-black/70" : "text-gray-400"}`}>
                                        <span>{msg.timestamp}</span>
                                        {msg.sender === "me" && (
                                            <>
                                                {msg.status === "sent" && <Check className="w-3 h-3" />}
                                                {msg.status === "delivered" && <CheckCheck className="w-3 h-3" />}
                                                {msg.status === "read" && <CheckCheck className="w-3 h-3 text-blue-600" />}
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Like Reaction */}
                                {msg.liked && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -bottom-2 -right-2 z-20 bg-black rounded-full p-1 border border-white/10 shadow-lg"
                                    >
                                        <Heart className="w-3 h-3 fill-red-500 text-red-500" />
                                    </motion.div>
                                )}
                            </div>
                        )}
                    </motion.div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/10 bg-black/40">
                <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2 border border-white/5 focus-within:border-white/20 transition-colors">
                    <button className="text-gray-400 hover:text-white transition-colors">
                        <Paperclip className="w-4 h-4" />
                    </button>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputValue.trim()}
                        className="text-neon-blue disabled:opacity-50 hover:scale-110 transition-transform"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
