import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { z } from "zod";

const patchSchema = z.object({
    id: z.string(),
    active: z.boolean(),
});

export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const parsed = patchSchema.safeParse(body);
        if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

        const userId = (session.user as any).id;

        // Try DB first
        try {
            const sub = await prisma.subscription.findFirst({
                where: { id: parsed.data.id, userId },
            });
            if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });

            const updated = await prisma.subscription.update({
                where: { id: parsed.data.id },
                data: { active: parsed.data.active },
            });

            const activeSubs = await prisma.subscription.findMany({
                where: { userId, active: true },
            });
            const totalSubCost = activeSubs.reduce((s, sub) => s + sub.amount, 0);

            return NextResponse.json({ subscription: updated, totalSubCost });
        } catch {
            // Dev-only demo fallback
            if (process.env.NODE_ENV !== "production") {
                const { DEMO_USER_ID, DEMO_SUBSCRIPTIONS } = await import("@/lib/demo-data");
                if (userId === DEMO_USER_ID) {
                    const sub = DEMO_SUBSCRIPTIONS.find(s => s.id === parsed.data.id);
                    if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });

                    const updated = { ...sub, active: parsed.data.active };
                    const activeSubs = DEMO_SUBSCRIPTIONS.filter(s =>
                        s.id === parsed.data.id ? parsed.data.active : s.active
                    );
                    const totalSubCost = activeSubs.reduce((s, sub) => s + sub.amount, 0);

                    return NextResponse.json({ subscription: updated, totalSubCost });
                }
            }
            return NextResponse.json({ error: "Internal server error" }, { status: 500 });
        }
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
