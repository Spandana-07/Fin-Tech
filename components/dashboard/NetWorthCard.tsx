"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface NetWorthCardProps {
    netWorth: number;
    history: number[];
    growth: number;
}

export default function NetWorthCard({ netWorth, history, growth }: NetWorthCardProps) {
    const [displayValue, setDisplayValue] = useState(0);
    const animated = useRef(false);

    useEffect(() => {
        if (animated.current) return;
        animated.current = true;
        let start = 0;
        const duration = 2000;
        const startTime = performance.now();

        const tick = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(Math.floor(eased * netWorth));
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }, [netWorth]);

    const chartData = history.map((v, i) => ({ month: i, value: v }));

    return (
        <motion.div
            className="bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl p-6 hover:border-[#4F7CFF]/40 transition-all duration-500 group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
        >
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400 font-medium">Net Worth</span>
                <span className="flex items-center gap-1 text-xs text-[#00E5A8] font-medium">
                    <TrendingUp size={14} /> +{growth}%
                </span>
            </div>
            <div className="text-3xl font-bold text-white mb-4 tracking-tight">
                ${displayValue.toLocaleString()}
            </div>
            <div className="h-16">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#4F7CFF"
                            strokeWidth={2}
                            dot={false}
                            animationDuration={2000}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
}
