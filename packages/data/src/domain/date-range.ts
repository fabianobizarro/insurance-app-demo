import { DomainError } from "./domain-error";
import { IsoDate } from "./iso-date";

export class DateRange {
	private constructor(
		public readonly startDate: IsoDate,
		public readonly endDate: IsoDate,
	) {}

	static create(startDate: string, endDate: string): DateRange {
		const start = IsoDate.create(startDate);
		const end = IsoDate.create(endDate);

		if (start.toDate().getTime() > end.toDate().getTime()) {
			throw new DomainError(
				"Policy start_date must be before or equal to end_date.",
			);
		}

		return new DateRange(start, end);
	}

	toJson(): { startDate: string; endDate: string } {
		return {
			startDate: this.startDate.toJson(),
			endDate: this.endDate.toJson(),
		};
	}

	static fromJson(json: { startDate: string; endDate: string }): DateRange {
		return DateRange.create(json.startDate, json.endDate);
	}
}
