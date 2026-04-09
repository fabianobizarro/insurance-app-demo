import { eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import { coverages } from "../schema";

export class CoveragesRepository {
	constructor(private readonly db: DrizzleD1Database) {}

	async getCoverageById(id: number) {
		const result = await this.db
			.select()
			.from(coverages)
			.where(eq(coverages.id, id))
			.get();
		return result;
	}

	async getCoveragesByPolicyId(policyId: string) {
		const result = await this.db
			.select()
			.from(coverages)
			.where(eq(coverages.policy_id, policyId))
			.all();
		return result;
	}

	async getAllCoverages() {
		const result = await this.db.select().from(coverages).all();
		return result;
	}

	async createCoverage(data: {
		policy_id: string;
		coverage: string;
		insured_amount: number;
		premium?: number;
	}) {
		const result = await this.db.insert(coverages).values(data).returning();
		return result;
	}

	async updateCoverage(
		id: number,
		data: Partial<{
			policy_id: string;
			coverage: string;
			insured_amount: number;
			premium: number;
		}>,
	) {
		const result = await this.db
			.update(coverages)
			.set(data)
			.where(eq(coverages.id, id))
			.returning();
		return result;
	}

	async deleteCoverage(id: number) {
		const result = await this.db
			.delete(coverages)
			.where(eq(coverages.id, id))
			.returning();
		return result;
	}
}
