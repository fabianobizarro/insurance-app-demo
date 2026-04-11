import {
    CoveragesRepository,
    Policy,
    PolicyRepository,
} from "@insurance-app/data";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import type { PolicyPremium } from "./calculate-premium.usecase";
import type { UseCase } from "./usecase";

type UseCaseRequest = {
    premium: PolicyPremium;
    policy: Policy;
};

export class UpdatePolicyPremiumUseCase
    implements UseCase<UseCaseRequest, Policy>
{
    private readonly db: DrizzleD1Database;

    constructor(d1Database: D1Database) {
        this.db = drizzle(d1Database);
    }

    async execute(request: UseCaseRequest): Promise<Policy> {
        const { premium, policy } = request;
        const policyRepo = new PolicyRepository(this.db);
        const coveragesRepo = new CoveragesRepository(this.db);

        const policyId = policy.id.toString();

        await policyRepo.updatePolicy(policyId, {
            risk_premium: premium.riskPremium,
            commercial_premium: premium.commercialPremium,
            gross_premium: premium.grossPremium,
            premium: premium.premium,
        });

        // const coverageUpdates = policy.coverages.map((coverage) => {
        // 	if (coverage.id == null) {
        // 		throw new Error("Coverage must have an id to update premium.");
        // 	}
        // 	return coveragesRepo.updateCoverage(coverage.id, {
        // 		premium: coverage.premium?.toNumber(),
        // 	});
        // });
        // await Promise.all(coverageUpdates);

        const policyRows = await policyRepo.getPolicyWithRelations(policyId);
        if (policyRows.length === 0) {
            throw new Error(`Policy not found after update: ${policyId}`);
        }

        const policyData = policyRows[0].policy;
        const coverages = await coveragesRepo.getCoveragesByPolicyId(policyId);

        return Policy.reconstitute({
            policy: policyData,
            insured: policyRows[0].insured ?? null,
            coverages,
        });
    }
}
