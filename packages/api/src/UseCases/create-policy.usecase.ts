import {
    CoveragesRepository,
    InsuredRepository,
    Policy,
    PolicyRepository,
} from "@insurance-app/data";
import { type DrizzleD1Database, drizzle } from "drizzle-orm/d1";
import type { PolicySchema } from "../request.schema";
import type { UseCase } from "./usecase";

export class CreatePolicyUseCase implements UseCase<PolicySchema, Policy> {
    private readonly db: DrizzleD1Database;
    constructor(d1Database: D1Database) {
        this.db = drizzle(d1Database);
    }
    public async execute(requestData: PolicySchema): Promise<Policy> {
        const policyRepo = new PolicyRepository(this.db);
        const insuredRepo = new InsuredRepository(this.db);
        const coveragesRepo = new CoveragesRepository(this.db);

        // Generate policy ID and timestamps
        const policyId = crypto.randomUUID();
        const createdAt = new Date().toISOString();

        // Create policy
        const [policy] = await policyRepo.createPolicy({
            id: policyId,
            start_date: requestData.start_date,
            end_date: requestData.end_date,
            status: "created",
            created_at: createdAt,
        });

        // Create insured (mapping address fields)
        const [insured] = await insuredRepo.createInsured({
            policy_id: policyId,
            first_name: requestData.insured.first_name,
            last_name: requestData.insured.last_name,
            birth_date: requestData.insured.birth_date,
            document: requestData.insured.document,
            phone: requestData.insured.phone,
            email: requestData.insured.email,
            address_line1: requestData.insured.address.line1,
            address_line2: requestData.insured.address.line2 || "",
        });

        // Create coverages
        const coveragePromises = requestData.coverages.map((coverage) =>
            coveragesRepo.createCoverage({
                policy_id: policyId,
                coverage: coverage.coverage,
                insured_amount: coverage.insured_amount,
            }),
        );
        const coverages = await Promise.all(coveragePromises);

        return Policy.reconstitute({
            policy,
            insured,
            coverages: coverages?.flat() ?? [],
        });
    }
}
