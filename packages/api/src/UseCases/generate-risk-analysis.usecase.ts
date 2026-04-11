import type { Policy } from "@insurance-app/data";
import { RiskAnalysisPrompt } from "./risk-analysis-prompt";
import type { UseCase } from "./usecase";

export type RiskAnalysis = {
    analysis: string;
};

export class GenerateRiskAnalysisUseCase
    implements UseCase<Policy, RiskAnalysis>
{
    constructor(private readonly ai: Ai) {}

    public async execute(policy: Policy): Promise<RiskAnalysis> {
        const prompt = new RiskAnalysisPrompt().build(policy);

        const response = await this.ai.run(
            "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
            {
                prompt,
                stream: false,
            },
        );

        const text =
            typeof response === "object" &&
            response !== null &&
            "response" in response
                ? (response as { response: string }).response
                : String(response);

        return {
            analysis: text,
        };
    }
}
