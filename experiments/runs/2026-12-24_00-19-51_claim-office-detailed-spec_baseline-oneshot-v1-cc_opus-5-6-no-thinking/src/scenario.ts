import { InvalidInputError } from "./errors.js";
import type { ClaimStep, QuoteStep, Scenario } from "./input.js";
import { Policy, type ClaimResult } from "./policy.js";
import { calculatePremium } from "./premium.js";

export interface QuoteResult {
  readonly premium: number;
}

export type StepResult = QuoteResult | ClaimResult;

/** Processes all steps in order; throws InvalidInputError if any of them is invalid. */
export function runScenario({ yearsWithMHPCO, steps }: Scenario): StepResult[] {
  const policies = new Map<number, Policy>();

  const quote = ({ items }: QuoteStep, index: number): QuoteResult => {
    const premium = calculatePremium(items, { yearsWithMHPCO, isFollowUp: policies.size > 0 });
    policies.set(index, new Policy(items));
    return { premium };
  };

  const claim = ({ policy: policyIndex, damages }: ClaimStep): ClaimResult => {
    const policy = policies.get(policyIndex);
    if (policy === undefined) {
      throw new InvalidInputError(`step ${policyIndex} is not an earlier quote`);
    }
    return policy.claim(damages);
  };

  return steps.map((step, index) => (step.op === "quote" ? quote(step, index) : claim(step)));
}
