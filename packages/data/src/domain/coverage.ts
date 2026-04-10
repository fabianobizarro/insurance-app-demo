import { DomainError } from "./domain-error";
import { Money } from "./money";
import { PolicyId } from "./policy-id";
import type { CoverageInsert, CoverageRow } from "./types";

export class Coverage {
	private constructor(
		public readonly id: number | null,
		public readonly policyId: PolicyId,
		public readonly name: string,
		public readonly insuredAmount: Money,
		public readonly premium: Money | null,
	) {}

	static create(input: {
		id?: number | null;
		policyId: string;
		name: string;
		insuredAmount: number;
		premium?: number | null;
	}): Coverage {
		if (!input.name || input.name.trim().length === 0) {
			throw new DomainError("Coverage name is required.");
		}

		return new Coverage(
			input.id ?? null,
			PolicyId.create(input.policyId),
			input.name.trim(),
			Money.create(input.insuredAmount),
			input.premium == null ? null : Money.create(input.premium),
		);
	}

	withPremium(premium: number): Coverage {
		return new Coverage(
			this.id,
			this.policyId,
			this.name,
			this.insuredAmount,
			Money.create(premium),
		);
	}

	toPersistence(): CoverageInsert {
		return {
			policy_id: this.policyId.toString(),
			coverage: this.name,
			insured_amount: this.insuredAmount.toNumber(),
			premium: this.premium?.toNumber(),
		};
	}

	static fromPersistence(row: CoverageRow): Coverage {
		return Coverage.create({
			id: row.id,
			policyId: row.policy_id,
			name: row.coverage,
			insuredAmount: row.insured_amount,
			premium: row.premium ?? null,
		});
	}

	toJson(): {
		id: number | null;
		policyId: string;
		name: string;
		insuredAmount: number;
		premium: number | null;
	} {
		return {
			id: this.id,
			policyId: this.policyId.toJson(),
			name: this.name,
			insuredAmount: this.insuredAmount.toJson(),
			premium: this.premium?.toJson() ?? null,
		};
	}

	static fromJson(json: {
		id: number | null;
		policyId: string;
		name: string;
		insuredAmount: number;
		premium: number | null;
	}): Coverage {
		return Coverage.create({
			id: json.id,
			policyId: json.policyId,
			name: json.name,
			insuredAmount: json.insuredAmount,
			premium: json.premium,
		});
	}
}
