"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface RiskGaugeProps {
    score: number;
    breakdown?: {
        emergencyCoverage: number;
        debtToIncome: number;
        savingsRate: number;
        stability: number;
    };
}

export default function RiskGauge({ score }: RiskGaugeProps) {
    const [displayScore, setDisplayScore] = useState(0);
    const [offset, setOffset] = useState(283);
    const animated = useRef(false);

    const circumference = 2 * Math.PI * 45;
    const color = score >= 80 ? "#00E5A8" : score >= 60 ? "#FFB020" : "#FF4D6D";

    useEffect(() => {
        if (animated.current) return;
        animated.current = true;

        const duration = 2000;
        const startTime = performance.now();

        const tick = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayScore(Math.floor(eased * score));
            setOffset(circumference - (circumference * eased * score) / 100);
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }, [score, circumference]);

    const label = score >= 80 ? "Excellent" : score >= 60 ? "Good" : "Needs Work";

    return (
        <motion.div
            className="bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl p-6 hover:border-[#4F7CFF]/40 transition-all duration-500 group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            whileHover={{ y: -4 }}
        >
            <span className="text-sm text-gray-400 font-medium">AI Risk IQ</span>

            <div className="flex items-center justify-center my-4">
                <div className="relative w-28 h-28">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                        <circle
                            cx="50" cy="50" r="45" fill="none"
                            stroke={color}
                            strokeWidth="8"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            className="transition-all duration-300"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-white">{displayScore}</span>
                        <span className="text-[10px] text-gray-400">/100</span>
                    </div>
                </div>
            </div>

            <div className="text-center">
                <span className="text-xs font-medium px-3 py-1 rounded-full" style={{ color, backgroundColor: `${color}15` }}>
                    {label}
                </span>
            </div>
        </motion.div>
    );
}
