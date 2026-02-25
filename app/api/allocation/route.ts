import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
    growth: z.number().min(0).max(100),
    stable: z.number().min(0).max(100),
    safety: z.number().min(0).max(100),
    liquid: z.number().min(0).max(100),
});

export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const parsed = updateSchema.safeParse(body);
        if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

        const total = parsed.data.growth + parsed.data.stable + parsed.data.safety + parsed.data.liquid;
        if (Math.abs(total - 100) > 1) {
            return NextResponse.json({ error: "Allocation must sum to 100%" }, { status: 400 });
        }

        const userId = (session.user as any).id;

        try {
            const allocation = await prisma.allocation.upsert({
                where: { userId },
                update: parsed.data,
                create: { userId, ...parsed.data },
            });
            return NextResponse.json({ allocation });
        } catch {
            // Dev-only fallback — return the submitted allocation as-is
            if (process.env.NODE_ENV !== "production") {
                return NextResponse.json({ allocation: { userId, ...parsed.data } });
            }
            return NextResponse.json({ error: "Internal server error" }, { status: 500 });
        }
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
