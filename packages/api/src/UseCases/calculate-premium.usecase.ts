import { Policy } from "@insurance-app/data/domain";
import type { UseCase } from "./usecase";

export type PolicyPremium = {
	riskPremium: number;
	commercialPremium: number;
  grossPremium: number;
  premium: number;
};

export class CalculatePremiumUseCase implements UseCase<Policy, PolicyPremium> {
  public async execute(policy: Policy): Promise<PolicyPremium> {
    console.log(policy);

    return {
			commercialPremium: 0,
			grossPremium: 0,
      riskPremium: 0,
			premium: 0
		};
	}
}
