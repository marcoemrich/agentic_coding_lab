import { createPolicy, settleClaim, type ClaimResult, type Policy } from "./claim.js";
import { calculatePremium } from "./premium.js";
import { InvalidInputError, parseScenario } from "./scenario.js";

export interface QuoteResult {
  premium: number;
}

export type StepResult = QuoteResult | ClaimResult;

export function processScenario(input: unknown): { results: StepResult[] } {
  const { yearsWithMHPCO, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): StepResult => {
    if (step.op === "quote") {
      const hasEarlierQuote = policies.size > 0;
      policies.set(index, createPolicy(step.items));
      return { premium: calculatePremium(step.items, { yearsWithMHPCO, hasEarlierQuote }) };
    }
    const policy = policies.get(step.policy);
    if (policy === undefined) {
      throw new InvalidInputError(
        `steps[${index}].policy: step ${step.policy} is not an earlier quote`,
      );
    }
    return settleClaim(policy, step.damages);
  });

  return { results };
}
