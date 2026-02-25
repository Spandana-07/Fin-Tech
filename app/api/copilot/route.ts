import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { z } from "zod";

const messageSchema = z.object({
    message: z.string().min(1).max(1000),
});

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const body = await request.json();
        const parsed = messageSchema.safeParse(body);
        if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

        const userId = (session.user as any).id;

        // Get financial context — try DB first, fallback to demo data
        let profile: any = null;
        let subscriptions: any[] = [];
        let allocation: any = null;
        try {
            profile = await prisma.financialProfile.findUnique({ where: { userId } });
            subscriptions = await prisma.subscription.findMany({ where: { userId, active: true } });
            allocation = await prisma.allocation.findUnique({ where: { userId } });
        } catch {
            if (process.env.NODE_ENV !== "production") {
                const { DEMO_USER_ID, DEMO_PROFILE, DEMO_SUBSCRIPTIONS, DEMO_ALLOCATION } = await import("@/lib/demo-data");
                if (userId === DEMO_USER_ID) {
                    profile = DEMO_PROFILE;
                    subscriptions = DEMO_SUBSCRIPTIONS.filter(s => s.active);
                    allocation = DEMO_ALLOCATION;
                }
            }
        }

        // Save user message (non-critical)
        try {
            await prisma.chatMessage.create({
                data: { userId, role: "user", content: parsed.data.message },
            });
        } catch {
            // DB unavailable — message not persisted
        }

        const financialContext = `
User Financial Data:
- Monthly Income: $${profile?.income || 0}
- Monthly Expenses: $${profile?.expenses || 0}
- Net Worth: $${profile?.netWorth || 0}
- Total Savings: $${profile?.savings || 0}
- Total Debt: $${profile?.totalDebt || 0}
- Emergency Fund: $${profile?.emergencyFund || 0}
- Monthly Surplus: $${(profile?.income || 0) - (profile?.expenses || 0)}
- Risk Score: ${profile?.riskScore || 0}/100
- Savings Goal: $${profile?.savingsGoal || 0}/month
- Active Subscriptions: ${subscriptions.map(s => `${s.name} ($${s.amount})`).join(", ")}
- Total Subscription Cost: $${subscriptions.reduce((s, sub) => s + sub.amount, 0).toFixed(2)}/month
- Allocation: Growth ${allocation?.growth || 45}%, Stable ${allocation?.stable || 25}%, Safety ${allocation?.safety || 20}%, Liquid ${allocation?.liquid || 10}%
`;

        let aiResponse: string;

        if (process.env.OPENAI_API_KEY) {
            try {
                const { default: OpenAI } = await import("openai");
                const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

                const completion = await openai.chat.completions.create({
                    model: "gpt-4o-mini",
                    messages: [
                        {
                            role: "system",
                            content: `You are an AI Financial Copilot for the AI Finance OS platform. Use the user's real financial data below to give precise, numeric answers. Always:
1. Explain your decision clearly
2. Show relevant calculations
3. Give actionable recommendations
4. Assess risk impact
Keep your tone professional and intelligent. Format your response as JSON with keys: answer, calculations, recommendation, riskImpact.

${financialContext}`,
                        },
                        { role: "user", content: parsed.data.message },
                    ],
                    temperature: 0.7,
                    max_tokens: 800,
                });

                aiResponse = completion.choices[0]?.message?.content || "I apologize, I could not process that request.";
            } catch (aiError) {
                console.error("OpenAI error:", aiError);
                aiResponse = generateFallbackResponse(parsed.data.message, profile, subscriptions);
            }
        } else {
            aiResponse = generateFallbackResponse(parsed.data.message, profile, subscriptions);
        }

        // Save assistant message (non-critical)
        try {
            await prisma.chatMessage.create({
                data: { userId, role: "assistant", content: aiResponse },
            });
        } catch {
            // DB unavailable — message not persisted
        }

        return NextResponse.json({ response: aiResponse });
    } catch (error) {
        console.error("Copilot error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

function generateFallbackResponse(message: string, profile: any, subscriptions: any[]) {
    const income = profile?.income || 8500;
    const expenses = profile?.expenses || 3680;
    const surplus = income - expenses;
    const netWorth = profile?.netWorth || 128450;
    const subTotal = subscriptions.reduce((s: number, sub: any) => s + sub.amount, 0);
    const msg = message.toLowerCase();

    if (msg.includes("afford") || msg.includes("buy") || msg.includes("spend")) {
        const amount = parseInt(message.replace(/[^0-9]/g, "")) || 2000;
        const canAfford = surplus > amount;
        return JSON.stringify({
            answer: canAfford
                ? `Yes, you can afford $${amount}. Your monthly surplus is $${surplus}, which comfortably covers this expense.`
                : `This would be tight. Your monthly surplus is $${surplus}. A $${amount} expense would ${amount > surplus ? "exceed" : "consume most of"} your surplus.`,
            calculations: `Monthly Income: $${income} | Monthly Expenses: $${expenses} | Surplus: $${surplus} | Requested: $${amount}`,
            recommendation: canAfford
                ? `Go for it. Consider pulling from your liquid allocation to minimize impact on savings goals.`
                : `Consider spacing this over 2–3 months or reducing discretionary spending by $${Math.round((amount - surplus) / 2)}/month first.`,
            riskImpact: canAfford ? "Low — Your emergency fund remains healthy." : "Moderate — This could reduce your safety buffer.",
        });
    }

    if (msg.includes("risk") || msg.includes("score")) {
        return JSON.stringify({
            answer: `Your current risk score is ${profile?.riskScore || 82}/100. This is considered ${(profile?.riskScore || 82) > 80 ? "excellent" : (profile?.riskScore || 82) > 60 ? "good" : "needs attention"}.`,
            calculations: `Emergency Coverage: ${((profile?.emergencyFund || 9200) / expenses).toFixed(1)} months | Debt-to-Income: ${(((profile?.totalDebt || 15000) / (income * 12)) * 100).toFixed(1)}% | Savings Rate: ${((surplus / income) * 100).toFixed(1)}%`,
            recommendation: "Maintain your current savings rate and aim to build your emergency fund to 6+ months of expenses.",
            riskImpact: "Your financial health is strong. Continue current trajectory.",
        });
    }

    if (msg.includes("subscription") || msg.includes("save")) {
        return JSON.stringify({
            answer: `You're spending $${subTotal.toFixed(2)}/month on ${subscriptions.length} subscriptions. I've identified potential savings opportunities.`,
            calculations: `Active subscriptions: ${subscriptions.length} | Total: $${subTotal.toFixed(2)}/mo | Annual: $${(subTotal * 12).toFixed(2)}`,
            recommendation: "Review unused subscriptions in the Leak Scanner. Canceling unused ones could save you $84+/month.",
            riskImpact: "Positive — Reducing subscriptions improves your savings rate.",
        });
    }

    return JSON.stringify({
        answer: `Based on your financial profile: Net Worth $${netWorth.toLocaleString()}, Monthly Surplus $${surplus.toLocaleString()}, Risk Score ${profile?.riskScore || 82}/100. Your finances are in good shape.`,
        calculations: `Income: $${income} | Expenses: $${expenses} | Savings: $${profile?.savings || 12400} | Debt: $${profile?.totalDebt || 15000}`,
        recommendation: "Continue your current savings plan. Consider increasing your growth allocation by 5% to accelerate wealth building.",
        riskImpact: "Stable — No immediate concerns detected.",
    });
}

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const userId = (session.user as any).id;
        let messages: any[] = [];
        try {
            messages = await prisma.chatMessage.findMany({
                where: { userId },
                orderBy: { createdAt: "asc" },
                take: 50,
            });
        } catch {
            // DB unavailable — return empty history
        }

        return NextResponse.json({ messages });
    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
