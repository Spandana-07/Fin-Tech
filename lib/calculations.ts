export function calculateRiskScore(profile: {
    income: number;
    expenses: number;
    savings: number;
    totalDebt: number;
    emergencyFund: number;
}): number {
    const monthlySurplus = profile.income - profile.expenses;
    const emergencyMonths = profile.emergencyFund / (profile.expenses || 1);
    const emergencyFundCoverage = Math.min(emergencyMonths / 6, 1);
    const debtToIncome = profile.totalDebt / ((profile.income * 12) || 1);
    const savingsRate = monthlySurplus / (profile.income || 1);
    const spendingVolatility = Math.max(0, 1 - (profile.expenses / (profile.income || 1)));

    const score = (
        emergencyFundCoverage * 0.25 +
        (1 - Math.min(debtToIncome, 1)) * 0.25 +
        spendingVolatility * 0.25 +
        Math.min(savingsRate, 1) * 0.25
    ) * 100;

    return Math.round(Math.max(0, Math.min(100, score)));
}

export function calculateProjection(
    contribution: number,
    annualReturn: number,
    years: number,
    currentSavings: number = 0
): number[] {
    const monthlyRate = annualReturn / 100 / 12;
    const projections: number[] = [];
    let balance = currentSavings;

    for (let y = 0; y <= years; y++) {
        projections.push(Math.round(balance));
        for (let m = 0; m < 12; m++) {
            balance = balance * (1 + monthlyRate) + contribution;
        }
    }

    return projections;
}

export function calculateAllocation(
    income: number,
    expenses: number,
    riskTolerance: string
): { growth: number; stable: number; safety: number; liquid: number } {
    const surplus = income - expenses;
    const surplusRatio = surplus / (income || 1);

    const profiles: Record<string, { growth: number; stable: number; safety: number; liquid: number }> = {
        low: { growth: 20, stable: 35, safety: 35, liquid: 10 },
        moderate: { growth: 45, stable: 25, safety: 20, liquid: 10 },
        high: { growth: 65, stable: 15, safety: 10, liquid: 10 },
    };

    const base = profiles[riskTolerance] || profiles.moderate;

    // Adjust based on surplus
    if (surplusRatio > 0.4) {
        base.growth += 5;
        base.liquid -= 5;
    } else if (surplusRatio < 0.1) {
        base.safety += 10;
        base.growth -= 10;
    }

    return base;
}
