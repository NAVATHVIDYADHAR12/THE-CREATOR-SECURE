import React, { useState, useEffect } from 'react';
import { MessageSquare, FileText, Sparkles, User, Bot, Clock } from 'lucide-react';
import QuickUploadSection from './QuickUploadSection';
import { motion } from 'framer-motion';

const AgencyAnalytics = () => {
    const [conversation, setConversation] = useState<any[]>([]);
    const [summary, setSummary] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        const loadChat = () => {
            const saved = localStorage.getItem('agency_client_chat');
            if (saved) {
                setConversation(JSON.parse(saved));
            }
        };
        loadChat();
        window.addEventListener('storage', loadChat);
        return () => window.removeEventListener('storage', loadChat);
    }, []);

    const generateSummary = () => {
        setIsGenerating(true);
        setTimeout(() => {
            // Simulate AI summarization based on content
            const clientMsgs = conversation.filter(m => m.role === 'user').length;
            const textSummary = `
                ## Client Session Summary
                
                **Engagement Level:** ${clientMsgs > 2 ? 'High' : 'Moderate'}
                **Key Topics:** Watermarking, DRM Protection, License Inquiry.
                
                **Transcript Analysis:**
                The client engaged with the AI Assistant to discuss security protocols. 
                Voice-to-text logging indicates a preference for direct communication. 
                No critical security incidents were flagged during this conversation.
                
                **Action Items:**
                - Review requested license upgrade.
                - Follow up on custom watermark patterns.
            `;
            setSummary(textSummary);
            setIsGenerating(false);
        }, 1500);
    };

    return (
        <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex gap-6">
            {/* Left: Conversation History */}
            <div className="w-1/2 flex flex-col bg-[#111] rounded-2xl border border-white/5 overflow-hidden">
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-cyan-400" />
                        <h3 className="font-bold text-white">Client Conversation Log</h3>
                    </div>
                    <span className="text-xs text-gray-500">{conversation.length} messages</span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-black/20">
                    {conversation.length === 0 ? (
                        <div className="text-center text-gray-500 mt-10">No conversation history found.</div>
                    ) : (
                        conversation.map((msg, idx) => (
                            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-cyan-500/20 text-cyan-400'}`}>
                                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                </div>
                                <div className={`flex-1 p-3 rounded-xl text-sm ${msg.role === 'user' ? 'bg-indigo-500/10 border border-indigo-500/20 text-gray-200' : 'bg-gray-800/50 border border-white/5 text-gray-300'}`}>
                                    <div className="flex justify-between items-start mb-1">
                                        <span className={`text-xs font-bold ${msg.role === 'user' ? 'text-indigo-400' : 'text-cyan-400'}`}>
                                            {msg.role === 'user' ? 'Client' : 'Nexus AI'}
                                        </span>
                                        <span className="text-[10px] text-gray-600 flex items-center gap-1">
                                            <Clock size={10} />
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <p className="leading-relaxed">{msg.text}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>


            {/* Right: Summary & Analytics */}
            <div className="w-1/2 flex flex-col gap-6">
                {/* Summary Card */}
                <div className="flex-1 bg-[#111] rounded-2xl border border-white/5 overflow-hidden flex flex-col">
                    {/* ... (existing summary card content) ... */}
                </div>

                {/* NEW: Quick Upload Section below Analytics */}
                <QuickUploadSection />
            </div>
        </div>
    );
};

export default AgencyAnalytics;
