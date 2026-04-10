import { DomainError } from "./domain-error";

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

	toJson(): string {
		return this.value;
	}

	static fromJson(json: string): PolicyId {
		return PolicyId.create(json);
	}
}
