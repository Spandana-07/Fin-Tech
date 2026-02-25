"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import type { SubscriptionData } from "@/types";

interface LeakCardProps {
    leakCount: number;
    leakTotal: number;
    subscriptions: SubscriptionData[];
    onUpdate: () => void;
}

export default function LeakCard({ leakCount, leakTotal, subscriptions, onUpdate }: LeakCardProps) {
    const [showModal, setShowModal] = useState(false);
    const [toggling, setToggling] = useState<string | null>(null);

    const handleToggle = async (id: string, active: boolean) => {
        setToggling(id);
        try {
            const res = await fetch("/api/subscriptions", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, active }),
            });
            if (res.ok) {
                toast.success(active ? "Subscription reactivated" : "Subscription cancelled — savings updated!");
                onUpdate();
            }
        } catch {
            toast.error("Failed to update subscription");
        } finally {
            setToggling(null);
        }
    };

    return (
        <>
            <motion.div
                className="bg-gradient-to-br from-[#FF4D6D]/5 to-white/[0.02] border border-[#FF4D6D]/20 rounded-2xl p-6 hover:border-[#FF4D6D]/40 transition-all duration-500 group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                whileHover={{ y: -4 }}
            >
                <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={16} className="text-[#FF4D6D] animate-pulse" />
                    <span className="text-sm text-gray-400 font-medium">Leak Scanner</span>
                </div>
                <div className="text-2xl font-bold text-[#FF4D6D] mb-1">
                    ${leakTotal.toFixed(2)}<span className="text-sm text-gray-400 font-normal">/mo wasted</span>
                </div>
                <p className="text-xs text-gray-500 mb-4">{leakCount} unused subscriptions detected</p>
                <button
                    onClick={() => setShowModal(true)}
                    className="w-full py-2.5 bg-[#FF4D6D]/10 border border-[#FF4D6D]/20 text-[#FF4D6D] rounded-xl text-sm font-medium hover:bg-[#FF4D6D]/20 transition-all"
                    aria-label="Fix subscription leaks"
                >
                    Fix Now
                </button>
            </motion.div>

            {/* Subscription Management Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center px-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowModal(false)} />
                        <motion.div
                            className="relative w-full max-w-lg bg-[#0F1629] border border-white/10 rounded-2xl p-6 shadow-2xl max-h-[80vh] overflow-y-auto"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white" aria-label="Close">
                                <X size={20} />
                            </button>
                            <h3 className="text-xl font-bold text-white mb-1">Subscription Manager</h3>
                            <p className="text-gray-400 text-sm mb-6">Toggle off unused subscriptions to save money</p>

                            <div className="space-y-3">
                                {subscriptions.map((sub) => {
                                    const isUnused = !sub.lastUsed || new Date(sub.lastUsed) < new Date(Date.now() - 30 * 86400000);
                                    return (
                                        <div key={sub.id} className={`flex items-center justify-between p-4 rounded-xl border ${isUnused && sub.active ? "border-[#FF4D6D]/20 bg-[#FF4D6D]/5" : "border-white/5 bg-white/[0.02]"}`}>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-white font-medium">{sub.name}</span>
                                                    {isUnused && sub.active && (
                                                        <span className="text-[10px] bg-[#FF4D6D]/20 text-[#FF4D6D] px-2 py-0.5 rounded-full">Unused</span>
                                                    )}
                                                </div>
                                                <span className="text-sm text-gray-400">${sub.amount}/mo · {sub.category}</span>
                                            </div>
                                            <button
                                                onClick={() => handleToggle(sub.id, !sub.active)}
                                                disabled={toggling === sub.id}
                                                className={`w-12 h-6 rounded-full transition-all relative ${sub.active ? "bg-[#00E5A8]" : "bg-gray-600"}`}
                                                aria-label={sub.active ? "Deactivate subscription" : "Activate subscription"}
                                            >
                                                {toggling === sub.id ? (
                                                    <Loader2 className="w-4 h-4 animate-spin absolute top-1 left-4 text-white" />
                                                ) : (
                                                    <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${sub.active ? "left-6" : "left-0.5"}`} />
                                                )}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-6 p-4 bg-[#00E5A8]/5 border border-[#00E5A8]/20 rounded-xl">
                                <span className="text-[#00E5A8] text-sm font-medium">
                                    Potential monthly savings: ${leakTotal.toFixed(2)}
                                </span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
