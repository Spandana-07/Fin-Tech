import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { z } from "zod";
import { calculateProjection } from "@/lib/calculations";

const projectionSchema = z.object({
    contribution: z.number().min(0),
    returnRate: z.number().min(0).max(50),
    years: z.number().min(1).max(50),
});

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const parsed = projectionSchema.safeParse(body);
        if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

        const userId = (session.user as any).id;

        // Get current savings — try DB first, fallback for demo user
        let currentSavings = 0;
        try {
            const profile = await prisma.financialProfile.findUnique({ where: { userId } });
            currentSavings = profile?.savings || 0;
        } catch {
            if (process.env.NODE_ENV !== "production") {
                const { DEMO_USER_ID, DEMO_PROFILE } = await import("@/lib/demo-data");
                if (userId === DEMO_USER_ID) currentSavings = DEMO_PROFILE.savings;
            }
        }

        const projections = calculateProjection(
            parsed.data.contribution,
            parsed.data.returnRate,
            parsed.data.years,
            currentSavings
        );

        const finalValue = projections[projections.length - 1];

        // Try to save projection to DB (non-critical, skip on failure)
        try {
            await prisma.projection.create({
                data: {
                    userId,
                    contribution: parsed.data.contribution,
                    returnRate: parsed.data.returnRate,
                    years: parsed.data.years,
                    projectedValue: finalValue,
                },
            });
        } catch {
            // DB unavailable — projection still calculated, just not persisted
        }

        return NextResponse.json({ projections, finalValue });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
