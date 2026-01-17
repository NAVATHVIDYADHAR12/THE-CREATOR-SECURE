"use client";
import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CustomCursor() {
    const [isHovering, setIsHovering] = useState(false);

    // Use MotionValues for high performance
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // Spring physics for the trailing "bubble" effect
    const springConfig = { damping: 25, stiffness: 150, mass: 0.5 };
    const cursorX = useSpring(mouseX, springConfig);
    const cursorY = useSpring(mouseY, springConfig);

    useEffect(() => {
        const moveCursor = (e: MouseEvent) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };

        const handleMouseOver = (e: MouseEvent) => {
            // Check if the target is clickable (button, link, input, etc.)
            const target = e.target as HTMLElement;
            if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('button') || target.closest('a') || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };

        window.addEventListener('mousemove', moveCursor);
        window.addEventListener('mouseover', handleMouseOver);

        return () => {
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('mouseover', handleMouseOver);
        };
    }, [mouseX, mouseY]);

    return (
        <>
            {/* Main Cursor (The uploaded arrow image) */}
            <motion.div
                className="fixed top-0 left-0 pointer-events-none z-[9999]"
                style={{
                    x: mouseX,
                    y: mouseY,
                    // Offset to center the pointer or align comfortably
                    translateX: '-2px',
                    translateY: '-2px',
                }}
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/custom-cursor.png"
                    alt="cursor"
                    className="w-16 h-16 object-contain drop-shadow-[0_0_10px_rgba(0,255,255,0.5)]"
                />
            </motion.div>

            {/* Trailing "Glass Bubble" Effect */}
            <motion.div
                className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full border border-cyan-500/30 bg-cyan-500/5 backdrop-blur-[1px]"
                style={{
                    x: cursorX,
                    y: cursorY,
                    width: 40,
                    height: 40,
                    translateX: '-50%',
                    translateY: '-50%',
                }}
                animate={{
                    scale: isHovering ? 2.5 : 1,
                    borderColor: isHovering ? 'rgba(0, 255, 255, 0.8)' : 'rgba(0, 255, 255, 0.3)',
                    backgroundColor: isHovering ? 'rgba(0, 255, 255, 0.1)' : 'rgba(0, 255, 255, 0.05)',
                }}
                transition={{ duration: 0.2 }}
            />
        </>
    );
}
