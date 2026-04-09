
import { policySchema } from "./request.schema";
import {
	WorkflowEntrypoint,
	type WorkflowEvent,
	type WorkflowStep,
} from "cloudflare:workers";

import { drizzle } from "drizzle-orm/d1";
import { CreatePolicyUseCase } from "./create-policy.usecase";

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

    const requestData = validationResult.data;

    try{
    const useCase = new CreatePolicyUseCase(env.insurance_db);

    const {coverages,insured, policy} = await useCase.execute(requestData);


      await env.issuance_workflow.create({ params: { policyId: policy.id } });

			// Return the complete created data
			const response = {
				policy,
				insured,
				coverages: coverages.map((c) => c[0]),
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
}

export class PolicyIssuanceWorkflow extends WorkflowEntrypoint<
	CloudflareBindings,
	WorkflowParams
> {
  async run(event: WorkflowEvent<Params>, step: WorkflowStep) {


    const _ = step.do('calculate policy premium', async () => { });
    const __ = step.do('update policy premium on db', async () => { });
    const __ = step.do('generate policy risky description', async () => { });
    const __ = step.do('generate pdf file', async () => { });
    const __ = step.do('update policy data', async () => { });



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
