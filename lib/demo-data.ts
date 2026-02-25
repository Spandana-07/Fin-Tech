/**
 * Dev-only demo credentials and mock data.
 * This module is ONLY used when NODE_ENV !== "production".
 * Provides a fully working demo login without a database connection.
 *
 * Demo Credentials:
 *   Email:    demo@fintech.com
 *   Password: Demo@123
 */

export const DEMO_EMAIL = "demo@fintech.com";
export const DEMO_PASSWORD = "Demo@123";
export const DEMO_USER_ID = "demo-user-dev";
export const DEMO_USER_NAME = "Demo User";

export const isDev = process.env.NODE_ENV !== "production";

export const DEMO_PROFILE = {
    id: "demo-profile",
    userId: DEMO_USER_ID,
    income: 8500,
    expenses: 3680,
    savings: 12400,
    netWorth: 128450,
    totalDebt: 15000,
    emergencyFund: 9200,
    savingsGoal: 1500,
    riskTolerance: "moderate",
    riskScore: 82,
    netWorthHistory: [98000, 102000, 108000, 112000, 118000, 122000, 125000, 128450],
    createdAt: new Date(),
    updatedAt: new Date(),
};

export const DEMO_SUBSCRIPTIONS = [
    { id: "demo-sub-1", userId: DEMO_USER_ID, name: "Netflix", amount: 15.99, category: "Entertainment", active: true, lastUsed: new Date(), billingDate: new Date(), createdAt: new Date() },
    { id: "demo-sub-2", userId: DEMO_USER_ID, name: "Spotify", amount: 9.99, category: "Music", active: true, lastUsed: new Date(), billingDate: new Date(), createdAt: new Date() },
    { id: "demo-sub-3", userId: DEMO_USER_ID, name: "Adobe CC", amount: 54.99, category: "Productivity", active: true, lastUsed: null, billingDate: new Date(), createdAt: new Date() },
    { id: "demo-sub-4", userId: DEMO_USER_ID, name: "Gym Membership", amount: 29.99, category: "Health", active: true, lastUsed: null, billingDate: new Date(), createdAt: new Date() },
];

export const DEMO_ALLOCATION = {
    id: "demo-alloc",
    userId: DEMO_USER_ID,
    growth: 45,
    stable: 25,
    safety: 20,
    liquid: 10,
    updatedAt: new Date(),
};
