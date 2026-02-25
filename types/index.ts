export interface FinancialData {
    income: number;
    expenses: number;
    savings: number;
    netWorth: number;
    totalDebt: number;
    emergencyFund: number;
    savingsGoal: number;
    riskTolerance: string;
    riskScore: number;
    netWorthHistory: number[];
}

export interface SubscriptionData {
    id: string;
    name: string;
    amount: number;
    category: string;
    active: boolean;
    lastUsed: string | null;
}

export interface AllocationData {
    growth: number;
    stable: number;
    safety: number;
    liquid: number;
}

export interface ProjectionData {
    contribution: number;
    returnRate: number;
    years: number;
    projectedValue: number;
}

export interface ChatMsg {
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
}

export interface CopilotResponse {
    answer: string;
    calculations?: string;
    recommendation?: string;
    riskImpact?: string;
}

export interface DashboardData {
    profile: FinancialData;
    subscriptions: SubscriptionData[];
    allocation: AllocationData;
    leakTotal: number;
    leakCount: number;
}
