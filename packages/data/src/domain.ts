import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import type { coverages as coveragesTable, insured as insuredTable, policies } from "./schema";
import type { PolicyStatus } from "./policy-status";

/**
 * Persistence models inferred from Drizzle schema.
 */
export type PolicyRow = InferSelectModel<typeof policies>;
export type PolicyInsert = InferInsertModel<typeof policies>;
export type InsuredRow = InferSelectModel<typeof insuredTable>;
export type InsuredInsert = InferInsertModel<typeof insuredTable>;
export type CoverageRow = InferSelectModel<typeof coveragesTable>;
export type CoverageInsert = InferInsertModel<typeof coveragesTable>;

const POLICY_STATUSES = ["created", "processsing", "done"] as const;

export class DomainError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "DomainError";
	}
}

export class PolicyId {
	private constructor(private readonly value: string) {}

	static create(value: string): PolicyId {
		if (!value || value.trim().length === 0) {
			throw new DomainError("Policy id is required.");
		}
		return new PolicyId(value.trim());
	}

	toString() {
		return this.value;
	}
}

export class IsoDate {
	private constructor(private readonly value: string) {}

	static create(value: string): IsoDate {
		if (!value || value.trim().length === 0) {
			throw new DomainError("Date value is required.");
		}
		const parsed = Date.parse(value);
		if (Number.isNaN(parsed)) {
			throw new DomainError(`Invalid ISO date: ${value}`);
		}
		return new IsoDate(value);
	}

	toString() {
		return this.value;
	}

	toDate() {
		return new Date(this.value);
	}
}

export class DateRange {
	private constructor(
		public readonly startDate: IsoDate,
		public readonly endDate: IsoDate,
	) {}

	static create(startDate: string, endDate: string): DateRange {
		const start = IsoDate.create(startDate);
		const end = IsoDate.create(endDate);

		if (start.toDate().getTime() > end.toDate().getTime()) {
			throw new DomainError("Policy start_date must be before or equal to end_date.");
		}

		return new DateRange(start, end);
	}
}

export class Address {
	private constructor(
		public readonly line1: string,
		public readonly line2: string,
	) {}

	static create(line1: string, line2: string): Address {
		if (!line1 || line1.trim().length === 0) {
			throw new DomainError("Address line1 is required.");
		}
		if (line2 == null) {
			throw new DomainError("Address line2 is required.");
		}

		return new Address(line1.trim(), line2);
	}
}

export class Money {
	private constructor(private readonly value: number) {}

	static create(value: number): Money {
		if (!Number.isFinite(value) || value < 0) {
			throw new DomainError("Money amount must be a non-negative number.");
		}
		return new Money(value);
	}

	toNumber() {
		return this.value;
	}
}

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
}

export class Insured {
	private constructor(
		public readonly id: number | null,
		public readonly policyId: PolicyId,
		public readonly firstName: string,
		public readonly lastName: string,
		public readonly birthDate: IsoDate,
		public readonly document: string,
		public readonly phone: string,
		public readonly email: string,
		public readonly address: Address,
	) {}

	static create(input: {
		id?: number | null;
		policyId: string;
		firstName: string;
		lastName: string;
		birthDate: string;
		document: string;
		phone: string;
		email: string;
		addressLine1: string;
		addressLine2: string;
	}): Insured {
		if (!input.firstName || input.firstName.trim().length === 0) {
			throw new DomainError("Insured first_name is required.");
		}
		if (!input.lastName || input.lastName.trim().length === 0) {
			throw new DomainError("Insured last_name is required.");
		}
		if (!input.document || input.document.trim().length === 0) {
			throw new DomainError("Insured document is required.");
		}
		if (!input.phone || input.phone.trim().length === 0) {
			throw new DomainError("Insured phone is required.");
		}
		if (!input.email || input.email.trim().length === 0) {
			throw new DomainError("Insured email is required.");
		}

		return new Insured(
			input.id ?? null,
			PolicyId.create(input.policyId),
			input.firstName.trim(),
			input.lastName.trim(),
			IsoDate.create(input.birthDate),
			input.document.trim(),
			input.phone.trim(),
			input.email.trim(),
			Address.create(input.addressLine1, input.addressLine2),
		);
	}

	toPersistence(): InsuredInsert {
		return {
			policy_id: this.policyId.toString(),
			first_name: this.firstName,
			last_name: this.lastName,
			birth_date: this.birthDate.toString(),
			document: this.document,
			phone: this.phone,
			email: this.email,
			address_line1: this.address.line1,
			address_line2: this.address.line2,
		};
	}

	static fromPersistence(row: InsuredRow): Insured {
		return Insured.create({
			id: row.id,
			policyId: row.policy_id,
			firstName: row.first_name,
			lastName: row.last_name,
			birthDate: row.birth_date,
			document: row.document,
			phone: row.phone,
			email: row.email,
			addressLine1: row.address_line1,
			addressLine2: row.address_line2,
		});
	}
}

export class Policy {
	private insuredMember: Insured | null;
	private coverageItems: Coverage[];

	private constructor(
		public readonly id: PolicyId,
		public readonly period: DateRange,
		public readonly createdAt: IsoDate,
		private policyStatus: PolicyStatus,
		public readonly riskPremium: Money | null,
		public readonly commercialPremium: Money | null,
		public readonly grossPremium: Money | null,
		public readonly premium: Money | null,
		insured: Insured | null,
		coverages: Coverage[],
	) {
		this.insuredMember = insured;
		this.coverageItems = [...coverages];
	}

	static create(input: {
		id: string;
		startDate: string;
		endDate: string;
		createdAt: string;
		status?: PolicyStatus;
		riskPremium?: number | null;
		commercialPremium?: number | null;
		grossPremium?: number | null;
		premium?: number | null;
		insured?: Insured | null;
		coverages?: Coverage[];
	}): Policy {
		const status = input.status ?? "created";
		if (!POLICY_STATUSES.includes(status)) {
			throw new DomainError(`Invalid policy status: ${status}`);
		}

		return new Policy(
			PolicyId.create(input.id),
			DateRange.create(input.startDate, input.endDate),
			IsoDate.create(input.createdAt),
			status,
			input.riskPremium == null ? null : Money.create(input.riskPremium),
			input.commercialPremium == null ? null : Money.create(input.commercialPremium),
			input.grossPremium == null ? null : Money.create(input.grossPremium),
			input.premium == null ? null : Money.create(input.premium),
			input.insured ?? null,
			input.coverages ?? [],
		);
	}

	static reconstitute(input: {
		policy: PolicyRow;
		insured?: InsuredRow | null;
		coverages?: CoverageRow[];
	}): Policy {
		return Policy.create({
			id: input.policy.id,
			startDate: input.policy.start_date,
			endDate: input.policy.end_date,
			createdAt: input.policy.created_at,
			status: (input.policy.status as PolicyStatus) ?? "created",
			riskPremium: input.policy.risk_premium ?? null,
			commercialPremium: input.policy.commercial_premium ?? null,
			grossPremium: input.policy.gross_premium ?? null,
			premium: input.policy.premium ?? null,
			insured: input.insured ? Insured.fromPersistence(input.insured) : null,
			coverages: (input.coverages ?? []).map(Coverage.fromPersistence),
		});
	}

	get status(): PolicyStatus {
		return this.policyStatus;
	}

	get insured(): Insured | null {
		return this.insuredMember;
	}

	get coverages(): Coverage[] {
		return [...this.coverageItems];
	}

	changeStatus(status: PolicyStatus) {
		if (!POLICY_STATUSES.includes(status)) {
			throw new DomainError(`Invalid policy status: ${status}`);
		}
		this.policyStatus = status;
	}

	assignInsured(insured: Insured) {
		if (insured.policyId.toString() !== this.id.toString()) {
			throw new DomainError("Insured policy_id must match policy id.");
		}
		this.insuredMember = insured;
	}

	addCoverage(coverage: Coverage) {
		if (coverage.policyId.toString() !== this.id.toString()) {
			throw new DomainError("Coverage policy_id must match policy id.");
		}
		this.coverageItems.push(coverage);
	}

	toPolicyPersistence(): PolicyInsert {
		return {
			id: this.id.toString(),
			start_date: this.period.startDate.toString(),
			end_date: this.period.endDate.toString(),
			status: this.policyStatus,
			created_at: this.createdAt.toString(),
			risk_premium: this.riskPremium?.toNumber(),
			commercial_premium: this.commercialPremium?.toNumber(),
			gross_premium: this.grossPremium?.toNumber(),
			premium: this.premium?.toNumber(),
		};
	}
}
