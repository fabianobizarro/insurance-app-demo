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
    UpdatePolicyUseCase,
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

        if (request.method !== "POST")
            return new Response("Bad Request", { status: 400 });

        if (request.headers.get("x-api-key") !== env.API_KEY) {
            return new Response("Unauthorized", { status: 401 });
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
        /**
         * Fetch Policy data
         */
        const policy = await step.do("Fetch policy data", async () => {
            const getPolicy = new GetPolicyUseCase(this.env.insurance_db);
            const policy = await getPolicy.execute(
                event.payload.policyId as string,
            );

            if (!policy)
                throw new NonRetryableError(
                    `Policy not found with id ${event.payload.policyId}`,
                );

            console.log("Fetching Policy data OK - ", policy.id.toString());
            return policy.toJson();
        });

        /*
         * Update policy status to "processing"
         */
        await step.do("update policy status", async () => {
            const update = new UpdatePolicyUseCase(this.env.insurance_db);
            await update.execute({
                policyId: policy.id.toString(),
                status: "processsing",
            });
            console.log(`Updating Policy data OK - ${policy.id}`);
        });

        /**
         * Calculate policy premium
         */
        const policyPremium = await step.do(
            "calculate policy premium",
            async () => {
                const calculatePremium = new CalculatePremiumUseCase();
                const policyPremium = await calculatePremium.execute(
                    Policy.fromJson(policy),
                );

                console.log("Calculating Policy Premium OK ", policyPremium);
                return policyPremium;
            },
        );

        /**
         * Update policy premium on db
         */
        await step.do("update policy premium on db", async () => {
            const useCase = new UpdatePolicyPremiumUseCase(
                this.env.insurance_db,
            );

            await useCase.execute({
                premium: policyPremium,
                policy: Policy.fromJson(policy),
            });

            console.log(`Updatind Policy data - OK`);
        });

        /**
         * Generate Risk Analysis
         */
        const risk = await step.do(
            "generate policy risky description",
            async () => {
                const useCase = new GenerateRiskAnalysisUseCase(this.env.ai);

                const result = await useCase.execute(Policy.fromJson(policy));
                console.log(`Generating Risk Analysis - OK`);

                return result;
            },
        );

        /**
         * Generate PDF file
         */
        await step.do("generate pdf file", async () => {
            const useCase = new GeneratePolicyFileUseCase(
                this.env.bucket,
                this.env.browser,
            );

            policy.status = "done";
            const result = await useCase.execute(Policy.fromJson(policy));
            console.log(`Generating PDF file - OK`);

            return result;
        });

        /**
         * Update policy data on db
         */
        await step.do("update policy data", async () => {
            const update = new UpdatePolicyUseCase(this.env.insurance_db);

            await update.execute({
                policyId: policy.id,
                riskAnalysis: risk.analysis,
                status: "done",
            });

            console.log(`Updatind Policy data OK`);
        });
    }
}
