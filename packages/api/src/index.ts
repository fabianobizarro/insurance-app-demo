import {
	WorkflowEntrypoint,
	type WorkflowEvent,
	type WorkflowStep,
} from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import { type PolicySchema, policySchema } from "./request.schema";
import {
	CalculatePremiumUseCase,
	CreatePolicyUseCase,
	GetPolicyUseCase,
	UpdatePolicyPremiumUseCase,
} from "./UseCases";
import { Policy } from "@insurance-app/data";

export default {
	async fetch(
		request: Request,
		env: CloudflareBindings,
		_: ExecutionContext,
	): Promise<Response> {
		if (request.method === "GET") {
			const id = request.url.split("/").pop();
			if (!id) return new Response("Missing id", { status: 400 });
			const getPolicy = new GetPolicyUseCase(env.insurance_db);
			const policy = await getPolicy.execute(id);

			return new Response(JSON.stringify(policy?.toJson()), {
				status: 200,
				headers: { "Content-Type": "application/json" },
			});
		}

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

			const workflow = await env.issuance_workflow.create({
				params: { policyId: policy.id.toString() },
			});

			// Return the complete created data
			const response = {
				policy_id: policy.id.toString(),
				workflow_id: workflow.id,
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
		const policy = await step.do("Fetch policy data", async () => {
			try {
				const getPolicy = new GetPolicyUseCase(this.env.insurance_db);
				const policy = await getPolicy.execute(
					event.payload.policyId as string,
				);

        if (!policy)
					throw new NonRetryableError(
						`Policy not found with id ${event.payload.policyId}`,
					);

				console.log("step ok - policy id ", policy.id.toString());
				return policy.toJson();
			} catch (error) {
				console.log(error);
				throw new NonRetryableError(
					`Policy not found with id ${event.payload.policyId}`,
				);
			}
		});

		const policyPremium = await step.do(
			"calculate policy premium",
			async () => {
				console.log("CALCULATING POLICY PREMIUM");

				const calculatePremium = new CalculatePremiumUseCase();
        const policyPremium = await calculatePremium.execute(Policy.fromJson(policy));

				console.log("OK - ", policyPremium);
				return policyPremium;
			},
		);

		await step.do("update policy premium on db", async () => {
			console.log("UPDATING POLICY PREMIUM ON DB");

			const useCase = new UpdatePolicyPremiumUseCase(this.env.insurance_db);

      await useCase.execute({ premium: policyPremium, policy: Policy.fromJson(policy) });

      console.log(`UPDATE OK`);
		});

		//   const __ = step.do("generate policy risky description", async () => { });
		//   const __ = step.do("generate pdf file", async () => { });
		// const __ = step.do("update policy data", async () => {});

		// const data = await step.do("fetch data", async () => {
		// 	console.log("FETCHING DATA");

		// 	const response = await fetch("https://api.cloudflare.com/client/v4/ips");
		// 	const json = await response.json<any>();
		// 	console.log(json);
		// 	return json;
		// });

		// await step.sleep("pause", "20 seconds");

		// const result = await step.do(
		// 	"process data",
		// 	{ retries: { limit: 3, delay: "5 seconds", backoff: "linear" } },
		// 	async () => {
		// 		return {
		// 			name: event.payload.name ?? "World",
		// 			ipCount: data.result.ipv4_cidrs.length,
		// 		};
		// 	},
		// );

		// return result;
    return policy;
	}
}
