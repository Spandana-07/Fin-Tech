"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Lock, User, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    defaultMode?: "login" | "signup";
}

export default function AuthModal({ isOpen, onClose, defaultMode = "login" }: AuthModalProps) {
    const [mode, setMode] = useState<"login" | "signup">(defaultMode);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const normalizedEmail = email.toLowerCase().trim();

        try {
            const result = await signIn("credentials", {
                email: normalizedEmail,
                password,
                name: mode === "signup" ? name : undefined,
                action: mode === "signup" ? "signup" : "login",
                redirect: false,
            });

            if (result?.error) {
                if (result.error === "User already exists") {
                    toast.error("Account already exists. Try logging in.");
                } else if (result.error === "CredentialsSignin") {
                    toast.error("Invalid email or password.");
                } else {
                    toast.error(result.error || "Login failed. Please try again.");
                }
            } else {
                toast.success(mode === "signup" ? "Account created! Welcome aboard." : "Welcome back!");
                onClose();
                router.push("/dashboard");
                router.refresh();
            }
        } catch (error) {
            console.error("Auth error:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center px-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
                    <motion.div
                        className="relative w-full max-w-md bg-[#0F1629] border border-white/10 rounded-2xl p-8 shadow-2xl"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                    >
                        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition" aria-label="Close modal">
                            <X size={20} />
                        </button>

                        <h2 className="text-2xl font-bold text-white mb-1">
                            {mode === "login" ? "Welcome Back" : "Create Account"}
                        </h2>
                        <p className="text-gray-400 text-sm mb-6">
                            {mode === "login" ? "Sign in to your financial command center" : "Start your AI-powered financial journey"}
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {mode === "signup" && (
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Full name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-[#4F7CFF] focus:ring-1 focus:ring-[#4F7CFF] transition outline-none"
                                        required
                                        aria-label="Full name"
                                    />
                                </div>
                            )}
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <input
                                    type="email"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-[#4F7CFF] focus:ring-1 focus:ring-[#4F7CFF] transition outline-none"
                                    required
                                    aria-label="Email address"
                                />
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-[#4F7CFF] focus:ring-1 focus:ring-[#4F7CFF] transition outline-none"
                                    required
                                    minLength={6}
                                    aria-label="Password"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-[#4F7CFF]/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                aria-label={mode === "login" ? "Log in" : "Create account"}
                            >
                                {loading && <Loader2 className="animate-spin" size={18} />}
                                {mode === "login" ? "Log In" : "Start Free"}
                            </button>
                        </form>

                        <div className="mt-6 text-center">
                            <span className="text-gray-400 text-sm">
                                {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                            </span>
                            <button
                                onClick={() => setMode(mode === "login" ? "signup" : "login")}
                                className="text-[#4F7CFF] text-sm font-medium hover:underline"
                            >
                                {mode === "login" ? "Sign Up" : "Log In"}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
