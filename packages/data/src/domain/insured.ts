import { Address } from "./address";
import { DomainError } from "./domain-error";
import { IsoDate } from "./iso-date";
import { PolicyId } from "./policy-id";
import type { InsuredInsert, InsuredRow } from "./types";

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

	toJson(): {
		id: number | null;
		policyId: string;
		firstName: string;
		lastName: string;
		birthDate: string;
		document: string;
		phone: string;
		email: string;
		address: { line1: string; line2: string };
	} {
		return {
			id: this.id,
			policyId: this.policyId.toJson(),
			firstName: this.firstName,
			lastName: this.lastName,
			birthDate: this.birthDate.toJson(),
			document: this.document,
			phone: this.phone,
			email: this.email,
			address: this.address.toJson(),
		};
	}

	static fromJson(json: {
		id: number | null;
		policyId: string;
		firstName: string;
		lastName: string;
		birthDate: string;
		document: string;
		phone: string;
		email: string;
		address: { line1: string; line2: string };
	}): Insured {
		return Insured.create({
			id: json.id,
			policyId: json.policyId,
			firstName: json.firstName,
			lastName: json.lastName,
			birthDate: json.birthDate,
			document: json.document,
			phone: json.phone,
			email: json.email,
			addressLine1: json.address.line1,
			addressLine2: json.address.line2,
		});
	}
}
