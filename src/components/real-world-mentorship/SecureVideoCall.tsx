"use client";

import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, Settings, Shield } from "lucide-react";
import { motion } from "framer-motion";

interface SecureVideoCallProps {
    user: { name: string; avatar: string; role: string };
    onClose: () => void;
}

export const SecureVideoCall: React.FC<SecureVideoCallProps> = ({ user, onClose }) => {
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [duration, setDuration] = useState(0);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const watermarkCanvasRef = useRef<HTMLCanvasElement>(null);

    // Disable Right Click (DRM Mock)
    useEffect(() => {
        const handleContextMenu = (e: MouseEvent) => e.preventDefault();
        document.addEventListener("contextmenu", handleContextMenu);
        return () => document.removeEventListener("contextmenu", handleContextMenu);
    }, []);

    // Camera Setup
    useEffect(() => {
        let localStream: MediaStream;
        const startCamera = async () => {
            try {
                localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setStream(localStream);
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = localStream;
                }
            } catch (err) {
                console.error("Camera access denied:", err);
            }
        };
        startCamera();
        return () => {
            if (localStream) localStream.getTracks().forEach(track => track.stop());
        };
    }, []);

    // Use simulated timer
    useEffect(() => {
        const timer = setInterval(() => setDuration(prev => prev + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    // Dynamic Watermark
    useEffect(() => {
        const canvas = watermarkCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        let animationFrame: number;

        const renderWatermark = () => {
            if (!ctx) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Dynamic text
            const text = `${user.name} • ${new Date().toLocaleTimeString()} • SECURE SESSION`;
            ctx.font = "20px font-mono";
            ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
            ctx.save();
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate(-Math.PI / 4);
            ctx.textAlign = "center";

            // Repeat pattern
            for (let i = -2; i <= 2; i++) {
                for (let j = -2; j <= 2; j++) {
                    ctx.fillText(text, i * 300, j * 100);
                }
            }
            ctx.restore();

            animationFrame = requestAnimationFrame(renderWatermark);
        };
        renderWatermark();
        return () => cancelAnimationFrame(animationFrame);
    }, [user.name]);


    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
            {/* DRM Protection Layer */}
            <div className="absolute inset-0 z-[60] pointer-events-none bg-transparent" />

            {/* Header */}
            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-10 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-green-500" />
                    <div>
                        <h2 className="font-bold text-white flex items-center gap-2">
                            Secure Mentorship Call <span className="text-xs bg-red-500 px-2 py-0.5 rounded animate-pulse">REC</span>
                        </h2>
                        <span className="text-xs text-gray-400">End-to-End Encrypted • DRM Active</span>
                    </div>
                </div>
                <div className="bg-white/10 px-3 py-1 rounded-full text-white font-mono text-sm">
                    {formatTime(duration)}
                </div>
            </div>

            {/* Main Video Area */}
            <div className="flex-1 relative flex items-center justify-center bg-gray-900 overflow-hidden">
                {/* Remote Video (Mocked) */}
                <div className="relative w-full h-full">
                    <img
                        src={user.avatar || "/placeholder-avatar.jpg"}
                        alt="Remote User"
                        className="w-full h-full object-cover opacity-60 blur-sm"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-32 h-32 rounded-full bg-purple-600/20 flex items-center justify-center animate-pulse">
                            <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-28 h-28 rounded-full object-cover border-4 border-purple-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Self View */}
                <motion.div
                    drag
                    dragConstraints={{ left: 0, right: 300, top: 0, bottom: 300 }}
                    className="absolute bottom-24 right-6 w-48 h-36 bg-black rounded-xl overflow-hidden border border-white/20 shadow-2xl z-20"
                >
                    <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
                    />
                    {isVideoOff && (
                        <div className="w-full h-full flex items-center justify-center bg-gray-800 text-gray-400">
                            <VideoOff size={24} />
                        </div>
                    )}
                    <div className="absolute bottom-2 left-2 text-xs text-white bg-black/50 px-2 py-1 rounded">You</div>
                </motion.div>

                {/* Dynamic Watermark Overlay (Highest Z-Index below controls) */}
                <canvas
                    ref={watermarkCanvasRef}
                    width={1920}
                    height={1080}
                    className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-50"
                />
            </div>

            {/* Controls */}
            <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black via-black/80 to-transparent z-50 flex justify-center gap-6">
                <button
                    onClick={() => setIsMuted(!isMuted)}
                    className={`p-4 rounded-full ${isMuted ? 'bg-red-500' : 'bg-white/10 hover:bg-white/20'} text-white transition-all`}
                >
                    {isMuted ? <MicOff /> : <Mic />}
                </button>
                <button
                    onClick={() => setIsVideoOff(!isVideoOff)}
                    className={`p-4 rounded-full ${isVideoOff ? 'bg-red-500' : 'bg-white/10 hover:bg-white/20'} text-white transition-all`}
                >
                    {isVideoOff ? <VideoOff /> : <Video />}
                </button>
                <button
                    className="p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
                >
                    <Monitor />
                </button>
                <button
                    onClick={onClose}
                    className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-all px-8"
                >
                    <PhoneOff />
                </button>
            </div>
        </div>
    );
};
