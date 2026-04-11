import type { PolicyStatus } from "../policy-status";
import { Coverage } from "./coverage";
import { DateRange } from "./date-range";
import { DomainError } from "./domain-error";
import { Insured } from "./insured";
import { IsoDate } from "./iso-date";
import { Money } from "./money";
import { PolicyId } from "./policy-id";
import type { CoverageRow, InsuredRow, PolicyInsert, PolicyRow } from "./types";

export type PolicyStatus = 'created'| 'processsing' | 'done';

const POLICY_STATUSES = ["created", "processsing", "done"] as const;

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
		public readonly riskAnalysis: string | null,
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
		riskAnalysis?: string | null;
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
			input.commercialPremium == null
				? null
				: Money.create(input.commercialPremium),
			input.grossPremium == null ? null : Money.create(input.grossPremium),
			input.premium == null ? null : Money.create(input.premium),
			input.riskAnalysis ?? null,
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
			riskAnalysis: input.policy.risk_analysis ?? null,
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
			risk_analysis: this.riskAnalysis,
		};
	}

	toJson(): {
		id: string;
		startDate: string;
		endDate: string;
		createdAt: string;
		status: PolicyStatus;
		riskPremium: number | null;
		commercialPremium: number | null;
		grossPremium: number | null;
		premium: number | null;
		riskAnalysis: string | null;
		insured: ReturnType<Insured["toJson"]> | null;
		coverages: ReturnType<Coverage["toJson"]>[];
	} {
		return {
			id: this.id.toJson(),
			startDate: this.period.startDate.toJson(),
			endDate: this.period.endDate.toJson(),
			createdAt: this.createdAt.toJson(),
			status: this.policyStatus,
			riskPremium: this.riskPremium?.toJson() ?? null,
			commercialPremium: this.commercialPremium?.toJson() ?? null,
			grossPremium: this.grossPremium?.toJson() ?? null,
			premium: this.premium?.toJson() ?? null,
			riskAnalysis: this.riskAnalysis,
			insured: this.insuredMember?.toJson() ?? null,
			coverages: this.coverageItems.map((c) => c.toJson()),
		};
	}

	static fromJson(json: {
		id: string;
		startDate: string;
		endDate: string;
		createdAt: string;
		status: PolicyStatus;
		riskPremium: number | null;
		commercialPremium: number | null;
		grossPremium: number | null;
		premium: number | null;
		riskAnalysis: string | null;
		insured: ReturnType<Insured["toJson"]> | null;
		coverages: ReturnType<Coverage["toJson"]>[];
	}): Policy {
		return Policy.create({
			id: json.id,
			startDate: json.startDate,
			endDate: json.endDate,
			createdAt: json.createdAt,
			status: json.status,
			riskPremium: json.riskPremium,
			commercialPremium: json.commercialPremium,
			grossPremium: json.grossPremium,
			premium: json.premium,
			riskAnalysis: json.riskAnalysis,
			insured: json.insured ? Insured.fromJson(json.insured) : null,
			coverages: json.coverages.map((c) => Coverage.fromJson(c)),
		});
	}
}
