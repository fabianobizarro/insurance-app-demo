import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import { Policy } from "@insurance-app/data";
import { type PolicySchema, policySchema } from "./request.schema";
import {
  CalculatePremiumUseCase,
  CreatePolicyUseCase,
  GenerateRiskAnalysisUseCase,
  GetPolicyUseCase,
  UpdatePolicyPremiumUseCase,
} from "./UseCases";
import { GeneratePolicyFileUseCase } from "./UseCases/generate-policy-file.usecase";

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
        const policyPremium = await calculatePremium.execute(
          Policy.fromJson(policy),
        );

        console.log("OK - ", policyPremium);
        return policyPremium;
      },
    );

    await step.do("update policy premium on db", async () => {
      console.log("UPDATING POLICY PREMIUM ON DB");

      const useCase = new UpdatePolicyPremiumUseCase(this.env.insurance_db);

      await useCase.execute({
        premium: policyPremium,
        policy: Policy.fromJson(policy),
      });

      console.log(`UPDATE OK`);
    });

    const riskDescription = await step.do("generate policy risky description", async () => {

      console.log("GENERATING RISK DESCRIPTION");

      const useCase = new GenerateRiskAnalysisUseCase(this.env.ai);

      return await useCase.execute(Policy.fromJson(policy));
    });

    const bucketResponse = step.do("generate pdf file", async () => {

      const useCase = new GeneratePolicyFileUseCase(this.env.bucket, this.env.browser);

      // add risk description here, to avoid update the db
      const result = await useCase.execute(Policy.fromJson(policy));

      console.log('OOOOKKKKK ', result);

      return result;
    });


    /**
     * next steps
     * update policy when ruynning the workflow -> status in progress?
     * add risk analysis field to th epolicy domain and database
     * update the policy at the end of the provcesse -> status done and risk added
     */

    const policyUpdate = step.do("update policy data", async () => {

    });

    return policyUpdate;
  }
}
