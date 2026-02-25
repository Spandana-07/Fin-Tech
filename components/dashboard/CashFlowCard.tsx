"use client";
import { motion } from "framer-motion";
import { DollarSign, TrendingUp } from "lucide-react";

interface CashFlowCardProps {
    income: number;
    expenses: number;
}

export default function CashFlowCard({ income, expenses }: CashFlowCardProps) {
    const surplus = income - expenses;
    const savingsRate = ((surplus / income) * 100).toFixed(1);

    return (
        <motion.div
            className="bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl p-6 hover:border-[#00E5A8]/40 transition-all duration-500 group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ y: -4 }}
        >
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400 font-medium">Cash Flow</span>
                <DollarSign size={16} className="text-[#00E5A8]" />
            </div>
            <div className="text-3xl font-bold text-[#00E5A8] mb-1">
                +${surplus.toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mb-4">monthly surplus</p>

            <div className="space-y-2">
                <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Income</span>
                    <span className="text-white">${income.toLocaleString()}</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#00E5A8] rounded-full" style={{ width: "100%" }} />
                </div>
                <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Expenses</span>
                    <span className="text-white">${expenses.toLocaleString()}</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#FF4D6D] rounded-full" style={{ width: `${(expenses / income) * 100}%` }} />
                </div>
                <div className="flex items-center gap-1 pt-1">
                    <TrendingUp size={12} className="text-[#00E5A8]" />
                    <span className="text-[10px] text-gray-400">Savings rate: {savingsRate}%</span>
                </div>
            </div>
        </motion.div>
    );
}
