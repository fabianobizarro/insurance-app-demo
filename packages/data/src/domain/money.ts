import { DomainError } from "./domain-error";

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

	toJson(): number {
		return this.value;
	}

	static fromJson(json: number): Money {
		return Money.create(json);
	}
}
