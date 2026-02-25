"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Loader2 } from "lucide-react";
import type { CopilotResponse } from "@/types";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    parsed?: CopilotResponse;
}

export default function CopilotChat() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Load chat history
    useEffect(() => {
        fetch("/api/copilot")
            .then(r => r.json())
            .then(data => {
                if (data.messages) {
                    setMessages(data.messages.map((m: any) => ({
                        id: m.id,
                        role: m.role,
                        content: m.content,
                        parsed: tryParseJSON(m.content),
                    })));
                }
            })
            .catch(() => { });
    }, []);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, [messages]);

    const tryParseJSON = (str: string): CopilotResponse | undefined => {
        try {
            const parsed = JSON.parse(str);
            if (parsed.answer) return parsed;
        } catch { }
        return undefined;
    };

    const handleSend = async () => {
        if (!input.trim() || loading) return;
        const userMsg: Message = { id: Date.now().toString(), role: "user", content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/copilot", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: input }),
            });
            const data = await res.json();
            const parsed = tryParseJSON(data.response);
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: data.response,
                parsed,
            }]);
        } catch {
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: JSON.stringify({ answer: "Sorry, I couldn't process that request. Please try again.", recommendation: "Check your connection and retry." }),
                parsed: { answer: "Sorry, I couldn't process that request. Please try again.", recommendation: "Check your connection and retry." },
            }]);
        } finally {
            setLoading(false);
            inputRef.current?.focus();
        }
    };

    const renderAssistantMessage = (msg: Message) => {
        if (msg.parsed) {
            return (
                <div className="space-y-3">
                    <p className="text-sm text-gray-200 leading-relaxed">{msg.parsed.answer}</p>
                    {msg.parsed.calculations && (
                        <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                            <span className="text-[10px] text-[#4F7CFF] font-medium uppercase tracking-wider">Calculations</span>
                            <p className="text-xs text-gray-300 mt-1">{msg.parsed.calculations}</p>
                        </div>
                    )}
                    {msg.parsed.recommendation && (
                        <div className="bg-[#00E5A8]/5 rounded-lg p-3 border border-[#00E5A8]/10">
                            <span className="text-[10px] text-[#00E5A8] font-medium uppercase tracking-wider">Recommendation</span>
                            <p className="text-xs text-gray-300 mt-1">{msg.parsed.recommendation}</p>
                        </div>
                    )}
                    {msg.parsed.riskImpact && (
                        <div className="bg-[#FFB020]/5 rounded-lg p-3 border border-[#FFB020]/10">
                            <span className="text-[10px] text-[#FFB020] font-medium uppercase tracking-wider">Risk Impact</span>
                            <p className="text-xs text-gray-300 mt-1">{msg.parsed.riskImpact}</p>
                        </div>
                    )}
                </div>
            );
        }
        return <p className="text-sm text-gray-200 leading-relaxed">{msg.content}</p>;
    };

    return (
        <motion.div
            className="bg-gradient-to-br from-white/[0.07] to-white/[0.02] border border-white/10 rounded-2xl overflow-hidden flex flex-col"
            style={{ height: "500px" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <div className="px-6 py-4 border-b border-white/5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] flex items-center justify-center">
                    <Bot size={16} className="text-white" />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-white">AI Financial Copilot</h3>
                    <span className="text-[10px] text-gray-400">Powered by your real financial data</span>
                </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center py-12">
                        <Bot size={40} className="text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500 text-sm">Ask me anything about your finances</p>
                        <div className="flex flex-wrap gap-2 justify-center mt-4">
                            {["Can I afford $2000?", "How is my risk?", "Review my subscriptions"].map(q => (
                                <button
                                    key={q}
                                    onClick={() => { setInput(q); inputRef.current?.focus(); }}
                                    className="text-xs px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-gray-400 hover:text-white hover:border-[#4F7CFF]/40 transition"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <AnimatePresence>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            {msg.role === "assistant" && (
                                <div className="w-7 h-7 rounded-full bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] flex items-center justify-center flex-shrink-0 mt-1">
                                    <Bot size={14} className="text-white" />
                                </div>
                            )}
                            <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${msg.role === "user" ? "bg-[#4F7CFF] text-white" : "bg-white/5 border border-white/5"}`}>
                                {msg.role === "user" ? (
                                    <p className="text-sm">{msg.content}</p>
                                ) : (
                                    renderAssistantMessage(msg)
                                )}
                            </div>
                            {msg.role === "user" && (
                                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                                    <User size={14} className="text-gray-400" />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                {loading && (
                    <motion.div className="flex gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <div className="w-7 h-7 rounded-full bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] flex items-center justify-center flex-shrink-0">
                            <Bot size={14} className="text-white" />
                        </div>
                        <div className="bg-white/5 border border-white/5 rounded-2xl px-4 py-3 flex gap-1.5">
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Input */}
            <div className="px-6 py-4 border-t border-white/5">
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Ask about your finances..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-[#4F7CFF] focus:ring-1 focus:ring-[#4F7CFF] transition outline-none"
                        disabled={loading}
                        aria-label="Chat input"
                    />
                    <button
                        onClick={handleSend}
                        disabled={loading || !input.trim()}
                        className="px-4 bg-gradient-to-r from-[#4F7CFF] to-[#9B5CFF] rounded-xl text-white disabled:opacity-50 hover:shadow-lg hover:shadow-[#4F7CFF]/25 transition-all"
                        aria-label="Send message"
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
