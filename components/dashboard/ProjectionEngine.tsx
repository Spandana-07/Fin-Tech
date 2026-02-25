"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { TrendingUp, Loader2 } from "lucide-react";

export default function ProjectionEngine() {
    const [contribution, setContribution] = useState(500);
    const [returnRate, setReturnRate] = useState(8);
    const [years, setYears] = useState(10);
    const [projections, setProjections] = useState<number[]>([]);
    const [loading, setLoading] = useState(false);
    const [period, setPeriod] = useState<"monthly" | "yearly">("yearly");

    const fetchProjection = useCallback(async (c: number, r: number, y: number) => {
        setLoading(true);
        try {
            const res = await fetch("/api/projections", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contribution: c, returnRate: r, years: y }),
            });
            const data = await res.json();
            setProjections(data.projections || []);
        } catch {
            // Fallback: calculate client-side
            const monthlyRate = r / 100 / 12;
            let balance = 12400;
            const proj = [balance];
            for (let yr = 0; yr < y; yr++) {
                for (let m = 0; m < 12; m++) {
                    balance = balance * (1 + monthlyRate) + c;
                }
                proj.push(Math.round(balance));
            }
            setProjections(proj);
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial load
    useEffect(() => {
        fetchProjection(contribution, returnRate, years);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const debounceRef = useState<NodeJS.Timeout | null>(null);
    const handleChange = (setter: (v: number) => void, value: number, c: number, r: number, y: number) => {
        setter(value);
        if (debounceRef[0]) clearTimeout(debounceRef[0]);
        debounceRef[1](setTimeout(() => fetchProjection(c, r, y), 400));
    };

    const chartData = projections.map((val, i) => ({
        label: period === "yearly" ? `Year ${i}` : `M${i}`,
        value: val,
    }));

    const finalValue = projections[projections.length - 1] || 0;

    return (
        <motion.div
            className="bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">Wealth Projection</h3>
                <div className="flex bg-white/5 rounded-lg p-0.5">
                    <button
                        onClick={() => setPeriod("monthly")}
                        className={`px-3 py-1 text-xs rounded-md transition font-medium ${period === "monthly" ? "bg-[#4F7CFF] text-white" : "text-gray-400"}`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setPeriod("yearly")}
                        className={`px-3 py-1 text-xs rounded-md transition font-medium ${period === "yearly" ? "bg-[#4F7CFF] text-white" : "text-gray-400"}`}
                    >
                        Yearly
                    </button>
                </div>
            </div>

            {/* Projected Value */}
            <div className="mb-6 flex items-center gap-3">
                <TrendingUp size={20} className="text-[#00E5A8]" />
                <div>
                    <div className="text-2xl font-bold text-white">${finalValue.toLocaleString()}</div>
                    <span className="text-xs text-gray-400">projected in {years} years</span>
                </div>
                {loading && <Loader2 size={16} className="animate-spin text-gray-500 ml-auto" />}
            </div>

            {/* Chart */}
            <div className="h-48 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#4F7CFF" stopOpacity={0.3} />
                                <stop offset="100%" stopColor="#4F7CFF" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="label" tick={{ fill: "#6B7280", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#6B7280", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                        <Tooltip
                            contentStyle={{ backgroundColor: "#0F1629", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: "12px" }}
                            formatter={(value: any) => [`$${Number(value).toLocaleString()}`]}
                        />
                        <Area type="monotone" dataKey="value" stroke="#4F7CFF" strokeWidth={2} fill="url(#projGrad)" animationDuration={1500} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Sliders */}
            <div className="space-y-4">
                <div>
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-400">Monthly Contribution</span>
                        <span className="text-white font-medium">${contribution}</span>
                    </div>
                    <input
                        type="range" min={100} max={5000} step={50} value={contribution}
                        onChange={(e) => handleChange(setContribution, +e.target.value, +e.target.value, returnRate, years)}
                        className="w-full h-1 accent-[#4F7CFF] cursor-pointer"
                        aria-label="Monthly contribution slider"
                    />
                </div>
                <div>
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-400">Expected Return</span>
                        <span className="text-white font-medium">{returnRate}%</span>
                    </div>
                    <input
                        type="range" min={2} max={15} step={0.5} value={returnRate}
                        onChange={(e) => handleChange(setReturnRate, +e.target.value, contribution, +e.target.value, years)}
                        className="w-full h-1 accent-[#9B5CFF] cursor-pointer"
                        aria-label="Expected return rate slider"
                    />
                </div>
                <div>
                    <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-400">Time Horizon</span>
                        <span className="text-white font-medium">{years} years</span>
                    </div>
                    <input
                        type="range" min={1} max={30} value={years}
                        onChange={(e) => handleChange(setYears, +e.target.value, contribution, returnRate, +e.target.value)}
                        className="w-full h-1 accent-[#00E5A8] cursor-pointer"
                        aria-label="Time horizon slider"
                    />
                </div>
            </div>
        </motion.div>
    );
}
