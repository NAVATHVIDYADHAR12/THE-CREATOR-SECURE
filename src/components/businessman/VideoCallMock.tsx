"use client";

import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Users, MessageSquare, Layout, Circle, MonitorUp, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export const VideoCallMock = ({ user, onClose }: any) => {
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [duration, setDuration] = useState(0);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string>("");
    const videoRef = React.useRef<HTMLVideoElement>(null);

    // Call timer
    useEffect(() => {
        const timer = setInterval(() => setDuration(prev => prev + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    // Initialize Camera
    useEffect(() => {
        let localStream: MediaStream;

        const startCamera = async () => {
            try {
                localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setStream(localStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = localStream;
                }
            } catch (err) {
                console.error("Error accessing camera:", err);
                setError("Camera access denied or unavailable.");
            }
        };

        startCamera();

        return () => {
            if (localStream) {
                localStream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Toggle Audio
    useEffect(() => {
        if (stream) {
            stream.getAudioTracks().forEach(track => track.enabled = !isMuted);
        }
    }, [isMuted, stream]);

    // Toggle Video
    useEffect(() => {
        if (stream) {
            stream.getVideoTracks().forEach(track => track.enabled = !isVideoOff);
        }
    }, [isVideoOff, stream]);

    const formatTime = (secs: number) => {
        const mins = Math.floor(secs / 60);
        const s = secs % 60;
        return `${mins}:${s < 10 ? '0' : ''}${s}`;
    };

    const handleEndCall = () => {
        // Save to call history (mock recording)
        const history = JSON.parse(localStorage.getItem('call_recordings') || '[]');
        history.push({
            id: Date.now(),
            user: user.name,
            duration: formatTime(duration),
            date: new Date().toLocaleDateString(),
            size: "45 MB" // Mock size
        });
        localStorage.setItem('call_recordings', JSON.stringify(history));
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[60] bg-[#1a1a1a] flex flex-col text-white font-sans">
            {/* Header */}
            <div className="h-16 flex items-center justify-between px-6 bg-[#2a2a2a]">
                <div className="flex items-center gap-2">
                    <Shield size={20} className="text-green-500" />
                    <span className="text-sm font-semibold text-green-400">End-to-End Encrypted</span>
                </div>
                <div className="flex flex-col items-center">
                    <div className="text-sm font-medium opacity-70">Zoom Meeting ID: 884-293-112</div>
                    <div className="text-xs text-red-400 font-bold">{formatTime(duration)}</div>
                </div>
                <div className="px-3 py-1 bg-red-600 rounded text-xs font-bold flex items-center gap-2">
                    <Circle size={8} fill="currentColor" className="animate-pulse" /> REC
                </div>
            </div>

            {/* Main Video Area */}
            <div className="flex-1 flex relative bg-black overflow-hidden">
                {/* Remote User (Big) */}
                <div className="w-full h-full flex items-center justify-center p-4">
                    <div className="w-full h-full bg-[#333] rounded-lg relative overflow-hidden flex items-center justify-center">
                        <img
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`}
                            alt={user.name}
                            className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute bottom-4 left-4 bg-black/60 px-2 py-1 rounded text-sm font-bold">
                            {user.name}
                        </div>
                    </div>
                </div>

                {/* Self View (Small) - Real Camera */}
                <div className="absolute bottom-4 right-4 w-48 h-36 bg-[#222] rounded-lg border border-white/20 shadow-xl overflow-hidden z-10">
                    {error ? (
                        <div className="w-full h-full flex items-center justify-center text-xs text-red-500 text-center p-2">
                            {error}
                        </div>
                    ) : (
                        <div className="relative w-full h-full bg-black">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className={`w-full h-full object-cover transform scale-x-[-1] transition-opacity ${isVideoOff ? 'opacity-0' : 'opacity-100'}`}
                            />
                            {isVideoOff && (
                                <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-500">
                                    Camera Off
                                </div>
                            )}
                            <div className="absolute bottom-1 left-2 text-[10px] font-bold text-white bg-black/50 px-1 rounded">You</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Controls */}
            <div className="h-20 bg-[#1a1a1a] flex items-center justify-center gap-6 pb-2">
                <button onClick={() => setIsMuted(!isMuted)} className="flex flex-col items-center gap-1 group">
                    <div className={`p-3 rounded-xl transition ${isMuted ? 'bg-red-500' : 'bg-[#333] group-hover:bg-[#444]'}`}>
                        {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
                    </div>
                    <span className="text-xs text-gray-400">Mute</span>
                </button>

                <button onClick={() => setIsVideoOff(!isVideoOff)} className="flex flex-col items-center gap-1 group">
                    <div className={`p-3 rounded-xl transition ${isVideoOff ? 'bg-red-500' : 'bg-[#333] group-hover:bg-[#444]'}`}>
                        {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
                    </div>
                    <span className="text-xs text-gray-400">Stop Video</span>
                </button>

                <button className="flex flex-col items-center gap-1 group">
                    <div className="p-3 bg-[#333] rounded-xl group-hover:bg-[#444]">
                        <MonitorUp size={20} className="text-green-500" />
                    </div>
                    <span className="text-xs text-gray-400">Share Screen</span>
                </button>

                <button onClick={handleEndCall} className="flex flex-col items-center gap-1 ml-8">
                    <div className="px-8 py-3 bg-red-600 rounded-xl hover:bg-red-700 transition font-bold">
                        End
                    </div>
                    <span className="text-xs text-gray-400">Leave</span>
                </button>
            </div>
        </div>
    );
};
