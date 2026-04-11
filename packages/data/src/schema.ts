import { int, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const policies = sqliteTable("policies", {
	id: text().primaryKey(),
	start_date: text().notNull(),
	end_date: text().notNull(),
	status: text(),
	created_at: text().notNull(),
	risk_premium: real(),
	commercial_premium: real(),
	gross_premium: real(),
	premium: real(),
	risk_analysis: text(),
});

export const insured = sqliteTable("insured", {
	id: int().primaryKey({ autoIncrement: true }),
	policy_id: text()
		.notNull()
		.references(() => policies.id),
	first_name: text().notNull(),
	last_name: text().notNull(),
	birth_date: text().notNull(),
	document: text().notNull(),
	phone: text().notNull(),
	email: text().notNull(),
	address_line1: text().notNull(),
	address_line2: text().notNull(),
});

export const coverages = sqliteTable("coverages", {
	id: int().primaryKey({ autoIncrement: true }),
	policy_id: text()
		.notNull()
		.references(() => policies.id),
	coverage: text().notNull(),
	insured_amount: real().notNull(),
	premium: real(),
});
