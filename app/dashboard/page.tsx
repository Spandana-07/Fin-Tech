"use client";
import { useState, useEffect, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, LogOut, RefreshCw, Menu, X } from "lucide-react";
import toast from "react-hot-toast";
import NetWorthCard from "@/components/dashboard/NetWorthCard";
import RiskGauge from "@/components/dashboard/RiskGauge";
import CashFlowCard from "@/components/dashboard/CashFlowCard";
import LeakCard from "@/components/dashboard/LeakCard";
import AllocationPanel from "@/components/dashboard/AllocationPanel";
import ProjectionEngine from "@/components/dashboard/ProjectionEngine";
import CopilotChat from "@/components/dashboard/CopilotChat";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import type { DashboardData } from "@/types";

export default function Dashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [mobileMenu, setMobileMenu] = useState(false);

    const fetchDashboard = useCallback(async () => {
        try {
            const res = await fetch("/api/dashboard");
            if (res.ok) {
                const json = await res.json();
                setData(json);
            } else if (res.status === 401) {
                router.push("/");
            }
        } catch {
            toast.error("Failed to load dashboard");
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/");
            return;
        }
        if (status === "authenticated") fetchDashboard();
    }, [status, router, fetchDashboard]);

    const handleRefresh = () => {
        setLoading(true);
        fetchDashboard();
        toast.success("Dashboard refreshed");
    };

    const handleLogout = async () => {
        await signOut({ redirect: false });
        router.push("/");
        toast.success("Logged out successfully");
    };

    if (status === "loading" || loading) {
        return (
            <div className="min-h-screen bg-[#0B0F1A] p-6 pt-20">
                <div className="max-w-7xl mx-auto">
                    <DashboardSkeleton />
                </div>
            </div>
        );
    }

    if (!data) return null;

    const growthPercent = data.profile.netWorthHistory.length >= 2
        ? (((data.profile.netWorthHistory[data.profile.netWorthHistory.length - 1] - data.profile.netWorthHistory[0]) / data.profile.netWorthHistory[0]) * 100).toFixed(1)
        : "0";

    return (
        <div className="min-h-screen bg-[#0B0F1A]">
            {/* Dashboard Navbar */}
            <nav className="fixed top-0 left-0 right-0 z-40 border-b border-white/5 bg-[#0B0F1A]/90 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] flex items-center justify-center">
                            <Sparkles size={16} className="text-white" />
                        </div>
                        <span className="text-lg font-bold text-white hidden sm:block">AI Finance OS</span>
                    </div>

                    <div className="hidden md:flex items-center gap-2">
                        <span className="text-sm text-gray-400 mr-4">{session?.user?.name || session?.user?.email}</span>
                        <button onClick={handleRefresh} className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition" aria-label="Refresh dashboard">
                            <RefreshCw size={16} />
                        </button>
                        <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition" aria-label="Log out">
                            <LogOut size={16} /> Logout
                        </button>
                    </div>

                    <button className="md:hidden p-2 text-gray-400" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">
                        {mobileMenu ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                {/* Mobile menu */}
                {mobileMenu && (
                    <motion.div className="md:hidden border-t border-white/5 px-6 py-3 bg-[#0B0F1A]/95 backdrop-blur-xl" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                        <div className="flex flex-col gap-2">
                            <span className="text-sm text-gray-400 py-2">{session?.user?.email}</span>
                            <button onClick={handleRefresh} className="flex items-center gap-2 py-2 text-sm text-gray-400 hover:text-white">
                                <RefreshCw size={16} /> Refresh
                            </button>
                            <button onClick={handleLogout} className="flex items-center gap-2 py-2 text-sm text-gray-400 hover:text-white">
                                <LogOut size={16} /> Logout
                            </button>
                        </div>
                    </motion.div>
                )}
            </nav>

            {/* Main Content */}
            <main className="pt-20 px-4 md:px-6 pb-12 max-w-7xl mx-auto">
                {/* Header */}
                <motion.div className="mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <h1 className="text-2xl md:text-3xl font-bold text-white">Financial Command Center</h1>
                    <p className="text-gray-400 text-sm mt-1">All systems operational • Real-time data</p>
                </motion.div>

                {/* Top Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
                    <NetWorthCard
                        netWorth={data.profile.netWorth}
                        history={data.profile.netWorthHistory}
                        growth={parseFloat(growthPercent)}
                    />
                    <RiskGauge score={data.profile.riskScore} />
                    <CashFlowCard income={data.profile.income} expenses={data.profile.expenses} />
                    <LeakCard
                        leakCount={data.leakCount}
                        leakTotal={data.leakTotal}
                        subscriptions={data.subscriptions}
                        onUpdate={fetchDashboard}
                    />
                </div>

                {/* Middle Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-8">
                    <AllocationPanel allocation={data.allocation} onUpdate={fetchDashboard} />
                    <ProjectionEngine />
                </div>

                {/* Copilot */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
                    <div className="lg:col-span-2">
                        <CopilotChat />
                    </div>
                    <motion.div
                        className="bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl p-6"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            {[
                                { label: "Review Subscriptions", action: () => document.querySelector<HTMLButtonElement>('[aria-label="Fix subscription leaks"]')?.click(), color: "#FF4D6D" },
                                { label: "Adjust Allocation", action: () => document.querySelector<HTMLButtonElement>('[aria-label="Adjust allocation settings"]')?.click(), color: "#4F7CFF" },
                                { label: "Update Savings Goal", action: () => toast("Coming soon — savings goal editor", { icon: "🎯" }), color: "#00E5A8" },
                                { label: "Export Report", action: () => toast("Coming soon — PDF export", { icon: "📊" }), color: "#9B5CFF" },
                            ].map((item) => (
                                <button
                                    key={item.label}
                                    onClick={item.action}
                                    className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 text-sm text-gray-300 hover:bg-white/5 hover:border-white/10 transition-all text-left"
                                >
                                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
