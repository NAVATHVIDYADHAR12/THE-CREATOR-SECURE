import React, { useState, useEffect } from 'react';
import { Mic, Send, Bot, Sparkles } from 'lucide-react';

const AIAgentPanel = () => {
    const [isListening, setIsListening] = useState(false);
    const [messages, setMessages] = useState<{ role: 'user' | 'agent', text: string, timestamp: number }[]>([]);
    const [inputValue, setInputValue] = useState('');

    useEffect(() => {
        const saved = localStorage.getItem('agency_client_chat');
        if (saved) {
            setMessages(JSON.parse(saved));
        } else {
            const welcomeMsg = {
                role: 'agent' as const,
                text: 'Hello! I am your SecureShare assistant. Use voice or text to document your needs.',
                timestamp: Date.now()
            };
            setMessages([welcomeMsg]);
            localStorage.setItem('agency_client_chat', JSON.stringify([welcomeMsg]));
        }

        // Listen for updates (from other tabs or components)
        const handleStorage = () => {
            const updated = localStorage.getItem('agency_client_chat');
            if (updated) setMessages(JSON.parse(updated));
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const saveMessage = (newMsg: { role: 'user' | 'agent', text: string, timestamp: number }) => {
        setMessages(prev => {
            const updated = [...prev, newMsg];
            localStorage.setItem('agency_client_chat', JSON.stringify(updated));
            window.dispatchEvent(new Event('storage')); // Notify other components
            return updated;
        });
    };

    const handleSend = () => {
        if (!inputValue.trim()) return;

        const userMsg = { role: 'user' as const, text: inputValue, timestamp: Date.now() };
        saveMessage(userMsg);
        setInputValue('');

        // Simulate Agent Response
        setTimeout(() => {
            const responses = [
                "I've logged that note in the secure ledger.",
                "Understood. This conversation is being archived for the Agency Admin.",
                "I can see the watermarked file you are referring to.",
                "Voice note transcribed and saved."
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];

            saveMessage({
                role: 'agent',
                text: randomResponse,
                timestamp: Date.now()
            });
        }, 1000);
    };

    const toggleVoice = () => {
        if (isListening) {
            setIsListening(false);
            // Simulate end of voice - append a dummy voice message if input empty
            if (!inputValue) {
                setInputValue("This is a simulated voice-to-text transcription.");
            }
        } else {
            setIsListening(true);
            // In a real app, we'd start WebSpeechRecognition here
            // For demo: verify user sees listening state
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#111] border-l border-white/5">
            {/* Agent Avatar Area */}
            <div className="h-48 border-b border-white/5 relative overflow-hidden flex items-center justify-center bg-gradient-to-b from-cyan-900/10 to-transparent">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />

                <div className="relative text-center z-10">
                    <div className={`w-20 h-20 mx-auto rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-4 transition-all duration-500 ${isListening ? 'scale-110 shadow-[0_0_30px_rgba(6,182,212,0.4)]' : ''}`}>
                        <Bot className="w-10 h-10 text-cyan-400" />
                    </div>
                    <h3 className="text-white font-bold flex items-center justify-center gap-2">
                        Nexus AI
                        <Sparkles className="w-3 h-3 text-yellow-400" />
                    </h3>
                    <span className="text-xs text-green-400 font-mono">ONLINE • SECURE</span>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                            ? 'bg-cyan-600 text-white rounded-br-none border border-cyan-500'
                            : 'bg-gray-800 text-gray-100 rounded-bl-none border border-gray-700'
                            }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-white/5">
                <div className="relative">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask Nexus..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <button
                            onClick={toggleVoice}
                            className={`p-2 rounded-lg transition-colors ${isListening ? 'text-red-400 animate-pulse bg-red-500/10' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Mic className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleSend}
                            className="p-2 text-cyan-400 hover:text-cyan-300 transition-colors"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIAgentPanel;
