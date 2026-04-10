import { z } from "zod";

export const addressSchema = z.object({
	line1: z.string(),
	line2: z.string().optional(),
});

export const insuredSchema = z.object({
	first_name: z.string(),
	last_name: z.string(),
	birth_date: z.iso.date(),
	document: z.string().length(11),
	phone: z.string(),
	email: z.email(),
	address: addressSchema,
});

export const coverageSchema = z.object({
	coverage: z.string(),
	insured_amount: z.number().nonnegative(),
});

export const policySchema = z.object({
	start_date: z.iso.date(),
	end_date: z.iso.date(),
	insured: insuredSchema,
	coverages: z.array(coverageSchema).min(1),
});

export type PolicySchema = z.infer<typeof policySchema>;
export type InsuredSchema = z.infer<typeof insuredSchema>;
export type CoverageSchema = z.infer<typeof coverageSchema>;
export type AddressSchema = z.infer<typeof addressSchema>;
