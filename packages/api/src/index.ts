import {
	WorkflowEntrypoint,
	type WorkflowEvent,
	type WorkflowStep,
} from "cloudflare:workers";
import { type PolicySchema, policySchema } from "./request.schema";
import {
	CalculatePremiumUseCase,
	CreatePolicyUseCase,
	GetPolicyUseCase,
} from "./UseCases";

export default {
	async fetch(
		request: Request,
		env: CloudflareBindings,
		_: ExecutionContext,
	): Promise<Response> {
		const body = await request.json();

		const validationResult = await policySchema.safeParseAsync(body);

		if (!validationResult.success) {
			return new Response(
				JSON.stringify(JSON.parse(validationResult.error.message)),
				{
					status: 400,
					headers: { "Content-Type": "application/json" },
				},
			);
		}

		const requestData: PolicySchema = validationResult.data;

		try {
			const useCase = new CreatePolicyUseCase(env.insurance_db);

			const policy = await useCase.execute(requestData);

			await env.issuance_workflow.create({ params: { policyId: policy.id } });

			// Return the complete created data
			const response = {
				policy,
			};

			return new Response(JSON.stringify(response), {
				status: 201,
				headers: { "Content-Type": "application/json" },
			});
		} catch (error) {
			console.error("Error creating policy:", error);
			return new Response(
				JSON.stringify({ error: "Failed to create policy" }),
				{
					status: 500,
					headers: { "Content-Type": "application/json" },
				},
			);
		}
	},
} satisfies ExportedHandler<CloudflareBindings>;

type WorkflowParams = {
	policyId: string;
};

export class PolicyIssuanceWorkflow extends WorkflowEntrypoint<
	CloudflareBindings,
	WorkflowParams
> {
	async run(event: WorkflowEvent<Params>, step: WorkflowStep) {
		const policyPremium = step.do("calculate policy premium", async () => {
			const getPolicy = new GetPolicyUseCase(this.env.insurance_db);
			const policy = await getPolicy.execute(event.payload.policyId as string);
			if (!policy) {
				return null;
			}
      const calculatePremium = new CalculatePremiumUseCase();
			const policyPremium = await calculatePremium.execute(policy);

      return policyPremium;
		});

    const __ = step.do("update policy premium on db", async () => {



		});
		const __ = step.do("generate policy risky description", async () => {});
		const __ = step.do("generate pdf file", async () => {});
		const __ = step.do("update policy data", async () => {});

		const data = await step.do("fetch data", async () => {
			const response = await fetch("https://api.cloudflare.com/client/v4/ips");
			const json = await response.json<any>();
			console.log(json);
			return json;
		});

		await step.sleep("pause", "20 seconds");

		const result = await step.do(
			"process data",
			{ retries: { limit: 3, delay: "5 seconds", backoff: "linear" } },
			async () => {
				return {
					name: event.payload.name ?? "World",
					ipCount: data.result.ipv4_cidrs.length,
				};
			},
		);

		return result;
	}
}
