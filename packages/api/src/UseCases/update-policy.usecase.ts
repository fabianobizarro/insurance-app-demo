import {
    CoveragesRepository,
    InsuredRepository,
    Policy,
    PolicyRepository,
} from "@insurance-app/data";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import type { UpdatePolicySchema } from "../request.schema";
import type { UseCase } from "./usecase";

export class UpdatePolicyUseCase
    implements UseCase<UpdatePolicySchema, Policy>
{
    private readonly db: DrizzleD1Database;

    constructor(d1Database: D1Database) {
        this.db = drizzle(d1Database);
    }

    public async execute(requestData: UpdatePolicySchema): Promise<Policy> {
        const policyRepo = new PolicyRepository(this.db);
        const insuredRepo = new InsuredRepository(this.db);
        const coveragesRepo = new CoveragesRepository(this.db);

        const policyId = requestData.id;

        const policyUpdateData: Record<string, string> = {};
        if (requestData.start_date) {
            policyUpdateData.start_date = requestData.start_date;
        }
        if (requestData.end_date) {
            policyUpdateData.end_date = requestData.end_date;
        }

        if (Object.keys(policyUpdateData).length > 0) {
            await policyRepo.updatePolicy(policyId, policyUpdateData);
        }

        if (requestData.insured) {
            const existingInsured =
                await insuredRepo.getInsuredByPolicyId(policyId);
            const insuredData = {
                first_name: requestData.insured.first_name,
                last_name: requestData.insured.last_name,
                birth_date: requestData.insured.birth_date,
                document: requestData.insured.document,
                phone: requestData.insured.phone,
                email: requestData.insured.email,
                address_line1: requestData.insured.address.line1,
                address_line2: requestData.insured.address.line2 ?? "",
            };

            if (existingInsured) {
                await insuredRepo.updateInsured(
                    existingInsured.id,
                    insuredData,
                );
            } else {
                await insuredRepo.createInsured({
                    policy_id: policyId,
                    ...insuredData,
                });
            }
        }

        if (requestData.coverages) {
            const existingCoverages =
                await coveragesRepo.getCoveragesByPolicyId(policyId);
            for (const existing of existingCoverages) {
                await coveragesRepo.deleteCoverage(existing.id);
            }

            for (const coverage of requestData.coverages) {
                await coveragesRepo.createCoverage({
                    policy_id: policyId,
                    coverage: coverage.coverage,
                    insured_amount: coverage.insured_amount,
                });
            }
        }

        const policyRows = await policyRepo.getPolicyWithRelations(policyId);
        if (policyRows.length === 0) {
            throw new Error(`Policy not found after update: ${policyId}`);
        }

        const policyData = policyRows[0].policy;
        const insured =
            (await insuredRepo.getInsuredByPolicyId(policyId)) ?? null;
        const coverages = await coveragesRepo.getCoveragesByPolicyId(policyId);

        return Policy.reconstitute({
            policy: policyData,
            insured,
            coverages,
        });
    }
}
