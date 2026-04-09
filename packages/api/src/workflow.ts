import {
	WorkflowEntrypoint,
	type WorkflowEvent,
	type WorkflowStep,
} from "cloudflare:workers";

type WorkflowParams = {
	policyId: string;
}

export class PolicyIssuanceWorkflow extends WorkflowEntrypoint<
	CloudflareBindings,
	WorkflowParams
> {
  async run(event: WorkflowEvent<Params>, step: WorkflowStep) {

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
