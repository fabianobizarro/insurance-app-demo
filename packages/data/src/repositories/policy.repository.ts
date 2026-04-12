import { eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import type { PolicyStatus } from "../policy-status";
import { coverages, insured, policies } from "../schema";

export class PolicyRepository {
	constructor(private readonly db: DrizzleD1Database) {}

	async getPolicy(id: string) {
		const result = await this.db
			.select()
			.from(policies)
			.leftJoin(insured, eq(insured.policy_id, policies.id))
			.leftJoin(coverages, eq(coverages.policy_id, policies.id))
			.where(eq(policies.id, id))
			.all();
		return result;
	}

	async getAllPolicies() {
    const query = this.db
      .select({
        policy: policies,
        insured: insured,
      })
      .from(policies)
      .leftJoin(insured, eq(insured.policy_id, policies.id));

    return await query.all();
	}

	async createPolicy(data: {
		id: string;
		start_date: string;
		end_date: string;
		status?: PolicyStatus;
		created_at: string;
	}) {
		const result = await this.db.insert(policies).values(data).returning();
		return result;
	}

	async updatePolicy(
		id: string,
		data: Partial<{
			start_date: string;
			end_date: string;
			status: PolicyStatus;
			created_at: string;
		}>,
	) {
		const result = await this.db
			.update(policies)
			.set(data)
			.where(eq(policies.id, id))
			.returning();
		return result;
	}

	async deletePolicy(id: string) {
		const result = await this.db
			.delete(policies)
			.where(eq(policies.id, id))
			.returning();
		return result;
	}

	async getPolicyWithRelations(id: string) {
		const result = await this.db
			.select({
				policy: policies,
				insured: insured,
				coverages: coverages,
			})
			.from(policies)
			.leftJoin(insured, eq(insured.policy_id, policies.id))
			.leftJoin(coverages, eq(coverages.policy_id, policies.id))
			.where(eq(policies.id, id))
			.all();
		return result;
	}
}
