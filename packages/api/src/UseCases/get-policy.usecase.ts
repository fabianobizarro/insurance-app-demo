import {
    CoveragesRepository,
    InsuredRepository,
    Policy,
    PolicyRepository,
} from "@insurance-app/data";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import type { UseCase } from "./usecase";

export class GetPolicyUseCase implements UseCase<string, Policy | null> {
    private readonly db: DrizzleD1Database;

    constructor(d1Database: D1Database) {
        this.db = drizzle(d1Database);
    }
    async execute(policyId: string): Promise<Policy | null> {
        const policyRepo = new PolicyRepository(this.db);
        const insuredRepo = new InsuredRepository(this.db);
        const coveragesRepo = new CoveragesRepository(this.db);

        const policyRows = await policyRepo.getPolicyWithRelations(policyId);

        if (policyRows.length === 0) {
            return null;
        }

        const policyData = policyRows[0].policy;

        const [insured, coverages] = await Promise.all([
            insuredRepo.getInsuredByPolicyId(policyId),
            coveragesRepo.getCoveragesByPolicyId(policyId),
        ]);

        console.log("here?");
        return Policy.reconstitute({
            policy: policyData,
            insured: insured ?? null,
            coverages,
        });
    }
}
