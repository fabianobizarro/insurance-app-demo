import { Policy } from "@insurance-app/data";
import { createServerFn } from "@tanstack/react-start";
import { getAllPolicies, getPolicyFile } from "./policies.server";

export interface PolicyJson {
	id: string;
	startDate: string;
	endDate: string;
	createdAt: string;
	status: "created" | "processsing" | "done";
	riskPremium: number | null;
	commercialPremium: number | null;
	grossPremium: number | null;
	premium: number | null;
	riskAnalysis: string | null;
	insured: {
		id: number | null;
		policyId: string;
		firstName: string;
		lastName: string;
		birthDate: string;
		document: string;
		phone: string;
		email: string;
		address: {
			line1: string;
			line2: string;
		};
	} | null;
	coverages: object[];
}

export const fetchPolicies = createServerFn({ method: "GET" }).handler(
	async (): Promise<PolicyJson[]> => {
		const policyRows = await getAllPolicies();
		// Convert rows to Policy JSON
		const policies = policyRows.map((row) =>
			Policy.reconstitute({
				policy: row.policy,
				insured: row.insured,
				coverages: [],
			}).toJson(),
		);
		return policies;
	},
);

export const fetchPolicyFile = createServerFn({ method: "GET" })
	.inputValidator((data: { id: string }) => data)
	.handler(async ({ data }) => {
		return await getPolicyFile(data.id);
	});
