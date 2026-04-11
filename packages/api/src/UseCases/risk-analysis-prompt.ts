import type { Policy } from "@insurance-app/data";

export class RiskAnalysisPrompt {
    build(policy: Policy): string {
        const policyJson = policy.toJson();

        return `You are an expert insurance risk analyst. Analyze the following insurance policy and provide a concise risk description followed by a detailed risk analysis covering potential exposures, mitigating factors, and recommendations.

Policy data:
${JSON.stringify(policyJson, null, 2)}`;
    }
}
