import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, Save, Type, Image as ImageIcon, RotateCw, Grid, Layout, Video, FileText, Link as LinkIcon, Globe, Lock } from 'lucide-react';
import { unifiedStorage } from '@/lib/unified-storage';

const WatermarkStudio = () => {
    // State
    const [fileType, setFileType] = useState<'image' | 'video' | 'document'>('image');
    const [sourceFile, setSourceFile] = useState<string | null>(null);
    const [originalFileSrc, setOriginalFileSrc] = useState<string | null>(null);

    // Watermark Settings
    const [watermarkType, setWatermarkType] = useState<'text' | 'image'>('text');
    const [watermarkText, setWatermarkText] = useState('Confidential');
    const [opacity, setOpacity] = useState(0.3);
    const [rotation, setRotation] = useState(-30);
    const [fontSize, setFontSize] = useState(24);
    const [textColor, setTextColor] = useState('#ffffff');
    const [isRepeated, setIsRepeated] = useState(true);
    const [price, setPrice] = useState(100);
    const [category, setCategory] = useState<'market' | 'vault'>('market');
    const [isSaving, setIsSaving] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);

    const processFile = (file: File) => {
        if (file.size > 15 * 1024 * 1024) {
            alert("File is too large (>15MB). Please use a smaller file for this demo.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const result = event.target?.result as string;
            setSourceFile(result);
            setOriginalFileSrc(result);
        };
        reader.readAsDataURL(file);
    };

    // Handle File Input
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    // Handle Drag & Drop
    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const onDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            // Auto-detect type
            if (file.type.startsWith('image/')) setFileType('image');
            else if (file.type.startsWith('video/')) setFileType('video');
            else setFileType('document');

            processFile(file);
        }
    };

    // Draw Watermark (for Images)
    const drawWatermark = useCallback(() => {
        if (fileType !== 'image') return;
        const canvas = canvasRef.current;
        if (!canvas || !sourceFile) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const img = new Image();
        img.src = sourceFile;
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;

            ctx.drawImage(img, 0, 0);

            ctx.save();
            ctx.globalAlpha = opacity;
            ctx.fillStyle = textColor;
            ctx.font = `bold ${fontSize * 2}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            if (isRepeated) {
                const diagonal = Math.sqrt(Math.pow(canvas.width, 2) + Math.pow(canvas.height, 2));
                const tileSize = 300;
                for (let x = -diagonal; x < diagonal; x += tileSize) {
                    for (let y = -diagonal; y < diagonal; y += tileSize) {
                        ctx.save();
                        ctx.translate(x + canvas.width / 2, y + canvas.height / 2);
                        ctx.rotate((rotation * Math.PI) / 180);
                        ctx.fillText(watermarkText, 0, 0);
                        ctx.restore();
                    }
                }
            } else {
                ctx.translate(canvas.width / 2, canvas.height / 2);
                ctx.rotate((rotation * Math.PI) / 180);
                ctx.fillText(watermarkText, 0, 0);
            }
            ctx.restore();
        };
    }, [sourceFile, watermarkText, opacity, rotation, fontSize, textColor, isRepeated, fileType]);

    useEffect(() => {
        drawWatermark();
    }, [drawWatermark]);

    const handleSave = async () => {
        if (!sourceFile) return;
        setIsSaving(true);

        try {
            let previewSrc = sourceFile;

            // For images, generate the watermarked version as the preview
            if (fileType === 'image' && canvasRef.current) {
                previewSrc = canvasRef.current.toDataURL('image/jpeg', 0.7);
            }

            const newFile = {
                id: crypto.randomUUID(),
                name: `Protected_${fileType}_${new Date().toLocaleTimeString()}`,
                type: fileType,
                src: previewSrc,
                originalSrc: originalFileSrc,
                date: new Date().toISOString(),
                price: price,
                category: category,
                watermarkSettings: {
                    text: watermarkText,
                    opacity,
                    rotation,
                    fontSize,
                    color: textColor,
                    isRepeated
                }
            };

            await unifiedStorage.saveFile(newFile);

            setIsSaving(false);
            alert(`File Protected & SAVED to ${category === 'market' ? 'Public Marketplace' : 'Private Vault'}!`);

            // Reset
            setSourceFile(null);
            setOriginalFileSrc(null);
        } catch (error) {
            console.error("Storage Error:", error);
            setIsSaving(false);
            alert('Error saving file. Files over 15MB might be too large for this demo.');
        }
    };

    return (
        <div className="h-full flex flex-col xl:flex-row gap-6">
            {/* Editor Panel */}
            <div className="flex-1 bg-black/40 rounded-2xl border border-white/5 p-6 flex flex-col relative overflow-hidden group">

                {/* File Type Tabs */}
                <div className="flex gap-4 mb-6 justify-center">
                    {(['image', 'video', 'document'] as const).map((type) => (
                        <button
                            key={type}
                            onClick={() => { setFileType(type); setSourceFile(null); }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${fileType === type ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            {type === 'image' && <ImageIcon className="w-4 h-4" />}
                            {type === 'video' && <Video className="w-4 h-4" />}
                            {type === 'document' && <FileText className="w-4 h-4" />}
                            <span className="capitalize">{type}</span>
                        </button>
                    ))}
                </div>

                <div className="flex-1 flex items-center justify-center relative min-h-[400px]">
                    {!sourceFile ? (
                        <div
                            onDragOver={onDragOver}
                            onDragLeave={onDragLeave}
                            onDrop={onDrop}
                            className={`text-center p-12 border-2 border-dashed rounded-xl transition-all w-full h-full flex flex-col items-center justify-center ${isDragging
                                    ? 'border-cyan-500 bg-cyan-500/10 scale-105'
                                    : 'border-white/10 hover:bg-white/5'
                                }`}
                        >
                            <Upload className={`w-12 h-12 mx-auto mb-4 transition-colors ${isDragging ? 'text-cyan-400' : 'text-gray-500'}`} />
                            <h3 className="text-xl font-bold text-white mb-2">
                                {isDragging ? 'Drop to Upload' : `Upload ${fileType === 'document' ? 'Document/Image' : fileType} Source`}
                            </h3>
                            <p className="text-gray-400 mb-6 text-sm">Drag and drop or click to upload</p>
                            <input
                                type="file"
                                accept={fileType === 'image' ? "image/*" : fileType === 'video' ? "video/*" : "*/*"}
                                onChange={handleFileUpload}
                                className="hidden"
                                id="file-upload"
                            />
                            <label
                                htmlFor="file-upload"
                                className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg cursor-pointer font-bold transition-all"
                            >
                                Select File
                            </label>
                        </div>
                    ) : (
                        <div className="relative max-w-full max-h-full">
                            {fileType === 'image' && (
                                <canvas ref={canvasRef} className="max-w-full max-h-[60vh] shadow-2xl rounded-lg" />
                            )}

                            {fileType === 'video' && (
                                <div className="relative">
                                    <video src={sourceFile} className="max-w-full max-h-[60vh] rounded-lg" controls />
                                    {/* CSS Watermark Overlay Preview */}
                                    <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center z-10">
                                        <div
                                            className="font-bold whitespace-nowrap"
                                            style={{
                                                color: textColor,
                                                opacity: opacity,
                                                transform: `rotate(${rotation}deg)`,
                                                fontSize: `${fontSize * 2}px`,
                                                textShadow: '0 0 10px rgba(0,0,0,0.5)'
                                            }}
                                        >
                                            {isRepeated ? (
                                                <div className="grid grid-cols-3 gap-12 opacity-50">
                                                    {Array(9).fill(watermarkText).map((t, i) => <span key={i}>{t}</span>)}
                                                </div>
                                            ) : watermarkText}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {fileType === 'document' && (
                                <div className="bg-white/10 p-12 rounded-xl text-center">
                                    <FileText className="w-24 h-24 mx-auto text-cyan-400 mb-4" />
                                    <p className="text-white font-mono truncate max-w-sm">Document Loaded</p>
                                    <div className="mt-4 p-4 border border-dashed border-white/20 rounded">
                                        <p className="text-sm text-gray-400">Watermark will be applied to preview where possible.</p>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={() => setSourceFile(null)}
                                className="absolute -top-12 right-0 p-2 bg-black/60 text-white hover:bg-red-500/80 rounded-full transition-colors z-20"
                            >
                                <Layout className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Controls Panel */}
            <div className="w-full xl:w-96 bg-[#111] rounded-2xl border border-white/5 p-6 h-fit overflow-y-auto custom-scrollbar max-h-full">
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <Type className="w-5 h-5 text-cyan-400" />
                    Watermark Settings
                </h3>

                <div className="space-y-6">
                    <div>
                        <label className="text-sm text-gray-400 block mb-2">Content</label>
                        <input
                            type="text"
                            value={watermarkText}
                            onChange={(e) => setWatermarkText(e.target.value)}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-1 focus:ring-cyan-500 outline-none"
                            placeholder="Confidential"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-400 block mb-2">Opacity ({opacity})</label>
                            <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={opacity}
                                onChange={(e) => setOpacity(parseFloat(e.target.value))}
                                className="w-full accent-cyan-500"
                            />
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 block mb-2">Rotation ({rotation}°)</label>
                            <input
                                type="range"
                                min="-180"
                                max="180"
                                value={rotation}
                                onChange={(e) => setRotation(parseInt(e.target.value))}
                                className="w-full accent-cyan-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                    <div>
                        <label className="text-sm text-gray-400 block mb-2">Details</label>
                        <input
                            type="color"
                            value={textColor}
                            onChange={(e) => setTextColor(e.target.value)}
                            className="w-full h-10 bg-black/40 border border-white/10 rounded-lg cursor-pointer p-1"
                            title="Text Color"
                        />
                    </div>
                    <div>
                        <label className="text-sm text-gray-400 block mb-2">Size: {fontSize}px</label>
                        <input
                            type="range"
                            min="12"
                            max="72"
                            value={fontSize}
                            onChange={(e) => setFontSize(parseInt(e.target.value))}
                            className="w-full accent-cyan-500 mt-2"
                        />
                    </div>
                </div>

                {fileType !== 'document' && (
                    <div className="mt-6">
                        <label className="text-sm text-gray-400 block mb-2">Pattern</label>
                        <div className="flex gap-2 p-1 bg-black/40 rounded-lg border border-white/10">
                            <button
                                onClick={() => setIsRepeated(false)}
                                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isRepeated ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white'}`}
                            >
                                Single
                            </button>
                            <button
                                onClick={() => setIsRepeated(true)}
                                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isRepeated ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white'}`}
                            >
                                Repeated
                            </button>
                        </div>
                    </div>
                )}

                <hr className="border-white/5 my-6" />

                <div className="space-y-4">
                    <div>
                        <label className="text-sm text-gray-400 block mb-2">License Price ($)</label>
                        <input
                            type="number"
                            min="0"
                            value={price}
                            onChange={(e) => setPrice(Number(e.target.value))}
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-1 focus:ring-cyan-500 outline-none font-bold text-lg"
                        />
                    </div>

                    <div>
                        <label className="text-sm text-gray-400 block mb-2">Publish To</label>
                        <div className="flex gap-2 p-1 bg-black/40 rounded-lg border border-white/10">
                            <button
                                onClick={() => setCategory('market')}
                                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${category === 'market' ? 'bg-green-500/20 text-green-400' : 'text-gray-400 hover:text-white'}`}
                            >
                                <Globe className="w-4 h-4" />
                                Public Market
                            </button>
                            <button
                                onClick={() => setCategory('vault')}
                                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${category === 'vault' ? 'bg-blue-500/20 text-blue-400' : 'text-gray-400 hover:text-white'}`}
                            >
                                <Lock className="w-4 h-4" />
                                Private Vault
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    <button
                        onClick={handleSave}
                        disabled={!sourceFile || isSaving}
                        className={`w-full py-4 text-center font-bold text-black rounded-xl transition-all flex items-center justify-center gap-2 ${!sourceFile || isSaving ? 'bg-gray-600 cursor-not-allowed' : 'bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 hover:to-cyan-400 shadow-lg shadow-cyan-500/20'}`}
                    >
                        {isSaving ? 'Processing...' : (
                            <>
                                <Save className="w-5 h-5" />
                                {category === 'market' ? 'Publish to Marketplace' : 'Save to Secure Vault'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WatermarkStudio;
