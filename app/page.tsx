"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Zap, Shield, Brain, TrendingUp, BarChart3, Bot, ArrowRight, Sparkles } from "lucide-react";
import AuthModal from "@/components/AuthModal";

const features = [
  { icon: Zap, title: "Autonomous Money Engine", desc: "Your finances run automatically — optimizing every dollar 24/7." },
  { icon: Shield, title: "Financial Threat Detection", desc: "AI scans for wasteful spending, fraud, and risk exposure instantly." },
  { icon: TrendingUp, title: "Wealth Growth Autopilot", desc: "Compound growth projections that adapt to your changing life." },
  { icon: Brain, title: "Behavioral Insights", desc: "Learn from your spending patterns and break bad financial habits." },
  { icon: BarChart3, title: "Smart Allocation System", desc: "Dynamic portfolio balancing based on risk tolerance and goals." },
  { icon: Bot, title: "AI Financial Copilot", desc: "Ask anything. Get precise answers using your real financial data." },
];

export default function Home() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) router.push("/dashboard");
  }, [session, router]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search.includes("login=true")) {
      setAuthMode("login");
      setAuthOpen(true);
    }
  }, []);

  const openAuth = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#4F7CFF]/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[#9B5CFF]/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 border-b border-white/5 bg-[#0B0F1A]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] flex items-center justify-center">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white">AI Finance OS</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => openAuth("login")} className="px-4 py-2 text-sm text-gray-300 hover:text-white transition" aria-label="Log in">
              Log In
            </button>
            <button onClick={() => openAuth("signup")} className="px-5 py-2.5 bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-[#4F7CFF]/25 transition-all" aria-label="Start free">
              Start Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300 mb-8">
              <span className="w-1.5 h-1.5 bg-[#00E5A8] rounded-full animate-pulse" />
              AI-Powered Financial Intelligence
            </span>
          </motion.div>

          <motion.h1
            className="text-5xl md:text-7xl font-black text-white leading-tight mb-6 tracking-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            Your Money.{" "}
            <span className="bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] bg-clip-text text-transparent">
              Running Itself.
            </span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            An autonomous financial operating system that grows, protects, and optimizes your wealth in real-time with AI intelligence.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <button
              onClick={() => openAuth("signup")}
              className="group px-8 py-4 bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] text-white font-semibold rounded-2xl hover:shadow-2xl hover:shadow-[#4F7CFF]/30 transition-all duration-300 flex items-center gap-2"
              aria-label="Start Free"
            >
              Start Free
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              className="px-8 py-4 border border-white/10 text-gray-300 font-medium rounded-2xl hover:border-white/20 hover:bg-white/5 transition-all duration-300"
              aria-label="See how it works"
            >
              See How It Works
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="flex flex-wrap justify-center gap-12 mt-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {[
              { label: "Assets Protected", value: "$2.4B" },
              { label: "Active Users", value: "50K+" },
              { label: "Avg. Savings", value: "$1,847/yr" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div className="text-center mb-16" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Built For Financial Intelligence</h2>
            <p className="text-gray-400 max-w-lg mx-auto">Six powerful modules working together to automate your entire financial life.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                className="group bg-gradient-to-br from-white/[0.05] to-transparent border border-white/5 rounded-2xl p-6 hover:border-[#4F7CFF]/30 hover:bg-white/[0.03] transition-all duration-500 cursor-pointer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                onClick={() => openAuth("signup")}
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#4F7CFF]/20 to-[#9B5CFF]/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                  <f.icon size={22} className="text-[#4F7CFF]" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
                <div className="flex items-center gap-1 mt-4 text-[#4F7CFF] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Explore <ArrowRight size={14} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            className="bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] rounded-3xl p-12 md:p-16 relative overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 relative">
              Stop Managing Money.<br />Start Running It.
            </h2>
            <p className="text-white/70 mb-8 max-w-lg mx-auto relative">
              Join thousands who automated their financial life with AI.
            </p>
            <button
              onClick={() => openAuth("signup")}
              className="px-8 py-4 bg-white text-[#0B0F1A] font-bold rounded-2xl hover:shadow-2xl hover:shadow-white/20 transition-all duration-300 relative"
              aria-label="Activate Financial Autopilot"
            >
              Activate Financial Autopilot
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-[#4F7CFF]" />
            <span className="text-sm text-gray-500">AI Finance OS © 2026</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <span className="hover:text-white transition cursor-pointer">Privacy</span>
            <span className="hover:text-white transition cursor-pointer">Terms</span>
            <span className="hover:text-white transition cursor-pointer">Contact</span>
          </div>
        </div>
      </footer>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} defaultMode={authMode} />
    </div>
  );
}
