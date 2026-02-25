import NextAuth from "next-auth";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import zod from "zod";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
    session: { strategy: "jwt" },
    pages: {
        signIn: "/",
    },
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
                name: { label: "Name", type: "text" },
                action: { label: "Action", type: "text" },
            },
            async authorize(credentials) {
                try {
                    const authSchema = zod.object({
                        email: zod.string().email().toLowerCase().trim(),
                        password: zod.string().min(6),
                        action: zod.string().optional(),
                        name: zod.string().optional(),
                    });

                    const parsed = authSchema.safeParse(credentials);
                    if (!parsed.success) return null;

                    const { email, password, action, name } = parsed.data;
                    const isSignUp = action === "signup";

                    // ── Dev-only demo credentials (no DB required) ──
                    if (process.env.NODE_ENV !== "production") {
                        const { DEMO_EMAIL, DEMO_PASSWORD, DEMO_USER_ID, DEMO_USER_NAME } = await import("@/lib/demo-data");
                        if (email === DEMO_EMAIL && !isSignUp) {
                            const isMatch = await bcrypt.compare(password, await bcrypt.hash(DEMO_PASSWORD, 10));
                            // Direct comparison as fallback (hash-of-same-password may differ)
                            if (password === DEMO_PASSWORD) {
                                return { id: DEMO_USER_ID, email: DEMO_EMAIL, name: DEMO_USER_NAME };
                            }
                            return null;
                        }
                    }

                    if (isSignUp) {
                        try {
                            const exists = await prisma.user.findUnique({
                                where: { email },
                            });
                            if (exists) throw new Error("User already exists");

                            const hashed = await bcrypt.hash(password, 10);

                            const user = await prisma.user.create({
                                data: {
                                    email,
                                    name: name || email.split("@")[0],
                                    password: hashed,
                                    financialProfile: {
                                        create: {
                                            income: 8500,
                                            expenses: 3680,
                                            savings: 12400,
                                            netWorth: 128450,
                                            totalDebt: 15000,
                                            emergencyFund: 9200,
                                            savingsGoal: 1500,
                                            riskTolerance: "moderate",
                                            riskScore: 35,
                                            netWorthHistory: [98000, 102000, 108000, 112000, 118000, 122000, 125000, 128450],
                                        },
                                    },
                                    allocation: {
                                        create: { growth: 45, stable: 25, safety: 20, liquid: 10 },
                                    },
                                },
                            });

                            await prisma.subscription.createMany({
                                data: [
                                    { userId: user.id, name: "Netflix", amount: 15.99, category: "Entertainment", active: true, lastUsed: new Date() },
                                    { userId: user.id, name: "Spotify", amount: 9.99, category: "Music", active: true, lastUsed: new Date() },
                                ],
                            });

                            return { id: user.id, email: user.email, name: user.name };
                        } catch (error: any) {
                            throw error;
                        }
                    }

                    // Login Logic — DB lookup
                    const user = await prisma.user.findUnique({ where: { email } });

                    if (!user || !user.password) return null;

                    const isValid = await bcrypt.compare(password, user.password);
                    if (!isValid) return null;

                    return { id: user.id, email: user.email, name: user.name };

                } catch (error: any) {
                    if (error.message === "User already exists") throw error;
                    return null;
                }
            },
        }),
        ...(process.env.GOOGLE_CLIENT_ID
            ? [
                GoogleProvider({
                    clientId: process.env.GOOGLE_CLIENT_ID!,
                    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
                }),
            ]
            : []),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) token.id = user.id;
            return token;
        },
        async session({ session, token }) {
            if (session.user) (session.user as any).id = token.id;
            return session;
        },
    },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
