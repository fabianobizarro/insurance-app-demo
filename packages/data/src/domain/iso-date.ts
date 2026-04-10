import { DomainError } from "./domain-error";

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

	toJson(): string {
		return this.value;
	}

	static fromJson(json: string): IsoDate {
		return IsoDate.create(json);
	}
}
