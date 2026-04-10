import { DomainError } from "./domain-error";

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

	toJson(): { line1: string; line2: string } {
		return { line1: this.line1, line2: this.line2 };
	}

	static fromJson(json: { line1: string; line2: string }): Address {
		return Address.create(json.line1, json.line2);
	}
}
