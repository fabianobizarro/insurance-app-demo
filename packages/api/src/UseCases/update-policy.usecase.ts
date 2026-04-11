import {
    CoveragesRepository,
    InsuredRepository,
    Policy,
    PolicyRepository,
    type PolicyStatus,
} from "@insurance-app/data";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import type { UseCase } from "./usecase";

export type UpdateData = {
    policyId: string;
    riskAnalysis?: string | null;
    status?: PolicyStatus | null;
};

export class UpdatePolicyUseCase implements UseCase<UpdateData, Policy | null> {
    private readonly db: DrizzleD1Database;

    constructor(d1Database: D1Database) {
        this.db = drizzle(d1Database);
    }

    public async execute(requestData: UpdateData): Promise<Policy | null> {
        const policyRepo = new PolicyRepository(this.db);
        const insuredRepo = new InsuredRepository(this.db);
        const coveragesRepo = new CoveragesRepository(this.db);
        const policyId = requestData.policyId;

        const existingRows = await policyRepo.getPolicyWithRelations(policyId);
        if (existingRows.length === 0) {
            return null;
        }

        const policyUpdateData: Record<string, string | null> = {};
        if (
            requestData.riskAnalysis !== undefined &&
            requestData.riskAnalysis !== null
        ) {
            policyUpdateData.risk_analysis = requestData.riskAnalysis;
        }
        if (requestData.status !== undefined && requestData.status !== null) {
            policyUpdateData.status = requestData.status;
        }

        if (Object.keys(policyUpdateData).length > 0) {
            await policyRepo.updatePolicy(policyId, policyUpdateData);
        }

        const policyRows = await policyRepo.getPolicyWithRelations(policyId);
        const policyData = policyRows[0].policy;

        const [insured, coverages] = await Promise.all([
            insuredRepo.getInsuredByPolicyId(policyId),
            coveragesRepo.getCoveragesByPolicyId(policyId),
        ]);

        return Policy.reconstitute({
            policy: policyData,
            insured: insured ?? null,
            coverages,
        });
    }
}
