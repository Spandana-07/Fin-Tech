"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import toast from "react-hot-toast";
import { Loader2, Settings2 } from "lucide-react";
import type { AllocationData } from "@/types";

const COLORS = ["#4F7CFF", "#9B5CFF", "#00E5A8", "#FFB020"];
const LABELS = ["Growth", "Stable", "Safety", "Liquid"];

interface AllocationPanelProps {
    allocation: AllocationData;
    onUpdate: () => void;
}

export default function AllocationPanel({ allocation, onUpdate }: AllocationPanelProps) {
    const [values, setValues] = useState(allocation);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const data = [
        { name: "Growth", value: values.growth },
        { name: "Stable", value: values.stable },
        { name: "Safety", value: values.safety },
        { name: "Liquid", value: values.liquid },
    ];

    const handleSlider = (key: keyof AllocationData, val: number) => {
        const diff = val - values[key];
        const others = (Object.keys(values) as (keyof AllocationData)[]).filter(k => k !== key);
        const totalOther = others.reduce((s, k) => s + values[k], 0);

        const newValues = { ...values, [key]: val };
        others.forEach(k => {
            newValues[k] = Math.max(0, Math.round(values[k] - (diff * values[k]) / (totalOther || 1)));
        });

        // Normalize to 100
        const total = Object.values(newValues).reduce((s, v) => s + v, 0);
        if (total !== 100) {
            newValues[others[0]] += 100 - total;
        }

        setValues(newValues);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch("/api/allocation", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
            });
            if (res.ok) {
                toast.success("Allocation updated!");
                onUpdate();
                setEditing(false);
            } else {
                const data = await res.json();
                toast.error(data.error || "Failed to update");
            }
        } catch {
            toast.error("Connection error");
        } finally {
            setSaving(false);
        }
    };

    return (
        <motion.div
            className="bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">Smart Allocation</h3>
                <button
                    onClick={() => setEditing(!editing)}
                    className="text-gray-400 hover:text-[#4F7CFF] transition p-2 rounded-lg hover:bg-white/5"
                    aria-label="Adjust allocation settings"
                >
                    <Settings2 size={18} />
                </button>
            </div>

            <div className="flex gap-8 items-center">
                <div className="w-40 h-40 flex-shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={45}
                                outerRadius={70}
                                paddingAngle={3}
                                dataKey="value"
                                animationDuration={1000}
                            >
                                {data.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i]} stroke="none" />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: "#0F1629", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff" }}
                                formatter={(value: any) => [`${value}%`]}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                <div className="flex-1 space-y-3">
                    {LABELS.map((label, i) => {
                        const key = label.toLowerCase() as keyof AllocationData;
                        return (
                            <div key={label}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-400 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                        {label}
                                    </span>
                                    <span className="text-white font-medium">{values[key]}%</span>
                                </div>
                                {editing && (
                                    <input
                                        type="range"
                                        min={0}
                                        max={80}
                                        value={values[key]}
                                        onChange={(e) => handleSlider(key, parseInt(e.target.value))}
                                        className="w-full h-1 accent-[#4F7CFF] cursor-pointer"
                                        aria-label={`${label} allocation slider`}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {editing && (
                <motion.div className="mt-4 flex gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] text-white rounded-xl text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                        {saving && <Loader2 className="animate-spin" size={14} />} Save Changes
                    </button>
                    <button onClick={() => { setValues(allocation); setEditing(false); }} className="px-4 py-2.5 border border-white/10 text-gray-400 rounded-xl text-sm hover:bg-white/5 transition">
                        Cancel
                    </button>
                </motion.div>
            )}
        </motion.div>
    );
}
