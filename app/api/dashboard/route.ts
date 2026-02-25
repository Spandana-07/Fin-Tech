import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { calculateRiskScore } from "@/lib/calculations";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const userId = (session.user as any).id;

        // ── Dev-only demo data fallback (no DB required) ──
        try {
            const profile = await prisma.financialProfile.findUnique({ where: { userId } });
            const subscriptions = await prisma.subscription.findMany({ where: { userId } });
            const allocation = await prisma.allocation.findUnique({ where: { userId } });

            if (!profile) throw new Error("No profile found");

            const riskScore = calculateRiskScore({
                income: profile.income,
                expenses: profile.expenses,
                savings: profile.savings,
                totalDebt: profile.totalDebt,
                emergencyFund: profile.emergencyFund,
            });

            await prisma.financialProfile.update({
                where: { userId },
                data: { riskScore },
            });

            const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
            const leakedSubs = subscriptions.filter(
                (s) => s.active && (!s.lastUsed || s.lastUsed < thirtyDaysAgo)
            );
            const leakTotal = leakedSubs.reduce((sum, s) => sum + s.amount, 0);

            return NextResponse.json({
                profile: { ...profile, riskScore },
                subscriptions,
                allocation: allocation || { growth: 45, stable: 25, safety: 20, liquid: 10 },
                leakTotal: Math.round(leakTotal * 100) / 100,
                leakCount: leakedSubs.length,
            });
        } catch (dbError) {
            // Fallback to demo data in development
            if (process.env.NODE_ENV !== "production") {
                const { DEMO_USER_ID, DEMO_PROFILE, DEMO_SUBSCRIPTIONS, DEMO_ALLOCATION } = await import("@/lib/demo-data");
                if (userId === DEMO_USER_ID) {
                    const riskScore = calculateRiskScore({
                        income: DEMO_PROFILE.income,
                        expenses: DEMO_PROFILE.expenses,
                        savings: DEMO_PROFILE.savings,
                        totalDebt: DEMO_PROFILE.totalDebt,
                        emergencyFund: DEMO_PROFILE.emergencyFund,
                    });

                    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
                    const leakedSubs = DEMO_SUBSCRIPTIONS.filter(
                        (s) => s.active && (!s.lastUsed || s.lastUsed < thirtyDaysAgo)
                    );
                    const leakTotal = leakedSubs.reduce((sum, s) => sum + s.amount, 0);

                    return NextResponse.json({
                        profile: { ...DEMO_PROFILE, riskScore },
                        subscriptions: DEMO_SUBSCRIPTIONS,
                        allocation: DEMO_ALLOCATION,
                        leakTotal: Math.round(leakTotal * 100) / 100,
                        leakCount: leakedSubs.length,
                    });
                }
            }
            console.error("Dashboard API error:", dbError);
            return NextResponse.json({ error: "Internal server error" }, { status: 500 });
        }
    } catch (error) {
        console.error("Dashboard API error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
