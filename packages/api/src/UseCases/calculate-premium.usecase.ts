import type { Policy } from "@insurance-app/data/domain";
import type { UseCase } from "./usecase";

const COMMERCIAL_RATE = 0.02;
const GLOBAL_TAX_RATE = 0.1;
const PROFIT_RATE = 0.05;
const DAYS_PER_MONTH = 30;

export type PolicyPremium = {
    riskPremium: number;
    commercialPremium: number;
    grossPremium: number;
    premium: number;
};

function getRiskRate(durationInMonths: number): number {
    if (durationInMonths >= 12) return 0.02;
    if (durationInMonths >= 10) return 0.01;
    if (durationInMonths >= 6) return 0.002;
    if (durationInMonths >= 1) return 0.001;

    return 0.02;
}

function durationInMonths(startDate: Date, endDate: Date): number {
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays / DAYS_PER_MONTH;
}

export class CalculatePremiumUseCase implements UseCase<Policy, PolicyPremium> {
    public async execute(policy: Policy): Promise<PolicyPremium> {
        const months = durationInMonths(
            policy.period.startDate.toDate(),
            policy.period.endDate.toDate(),
        );
        const riskRate = getRiskRate(months);

        const coveragePremiumsSum = policy.coverages.reduce((sum, c) => {
            return sum + c.insuredAmount.toNumber();
        }, 0);

        const riskPremium = coveragePremiumsSum * riskRate;
        const commercialPremium = riskPremium + riskPremium * COMMERCIAL_RATE;
        const tax = commercialPremium * GLOBAL_TAX_RATE;
        const profit = commercialPremium * PROFIT_RATE;
        const grossPremium = commercialPremium + tax + profit;
        const premium = grossPremium - tax;

        return {
            riskPremium,
            commercialPremium,
            grossPremium,
            premium,
        };
    }
}
