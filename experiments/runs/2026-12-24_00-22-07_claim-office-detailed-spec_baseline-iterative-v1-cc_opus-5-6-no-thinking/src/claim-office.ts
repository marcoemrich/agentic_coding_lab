import { Policy, type ClaimResult } from "./policy";
import { calculatePremium } from "./premium";
import { InvalidInputError, parseScenario } from "./scenario";

export interface QuoteResult {
  premium: number;
}

export type StepResult = QuoteResult | ClaimResult;

export const processScenario = (input: unknown): { results: StepResult[] } => {
  const { yearsWithMHPCO, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): StepResult => {
    if (step.op === "quote") {
      const isFollowUp = policies.size > 0;
      policies.set(index, new Policy(step.items));
      return { premium: calculatePremium(step.items, { yearsWithMHPCO, isFollowUp }) };
    }
    const policy = policies.get(step.policy);
    if (!policy) {
      throw new InvalidInputError(
        `steps[${index}].policy: step ${step.policy} is not an earlier quote`,
      );
    }
    return policy.claim(step.damages);
  });

  return { results };
};
