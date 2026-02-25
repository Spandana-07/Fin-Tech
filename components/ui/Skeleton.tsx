"use client";
import { motion } from "framer-motion";

export default function Skeleton({ className = "", count = 1 }: { className?: string; count?: number }) {
    return (
        <>
            {Array.from({ length: count }).map((_, i) => (
                <motion.div
                    key={i}
                    className={`bg-white/5 rounded-xl animate-pulse ${className}`}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                />
            ))}
        </>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-10 w-32" />
                    <Skeleton className="h-16 w-full" />
                </div>
            ))}
        </div>
    );
}
