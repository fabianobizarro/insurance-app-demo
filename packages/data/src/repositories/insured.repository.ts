import { eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import { insured } from "../schema";

export class InsuredRepository {
	constructor(private readonly db: DrizzleD1Database) {}

	async getInsuredById(id: number) {
		const result = await this.db
			.select()
			.from(insured)
			.where(eq(insured.id, id))
			.get();
		return result;
	}

	async getInsuredByPolicyId(policyId: string) {
		const result = await this.db
			.select()
			.from(insured)
			.where(eq(insured.policy_id, policyId))
			.get();
		return result;
	}

	async getAllInsured() {
		const result = await this.db.select().from(insured).all();
		return result;
	}

	async createInsured(data: {
		policy_id: string;
		first_name: string;
		last_name: string;
		birth_date: string;
		document: string;
		phone: string;
		email: string;
		address_line1: string;
		address_line2: string;
	}) {
		const result = await this.db.insert(insured).values(data).returning();
		return result;
	}

	async updateInsured(
		id: number,
		data: Partial<{
			policy_id: string;
			first_name: string;
			last_name: string;
			birth_date: string;
			document: string;
			phone: string;
			email: string;
			address_line1: string;
			address_line2: string;
		}>,
	) {
		const result = await this.db
			.update(insured)
			.set(data)
			.where(eq(insured.id, id))
			.returning();
		return result;
	}

	async deleteInsured(id: number) {
		const result = await this.db
			.delete(insured)
			.where(eq(insured.id, id))
			.returning();
		return result;
	}
}
