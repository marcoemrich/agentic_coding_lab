import { InvalidInputError } from './errors';
import { parseScenario } from './parse';
import { Policy, type ClaimResult } from './policy';
import { calculatePremium } from './premium';

export interface QuoteResult {
  premium: number;
}

export type StepResult = QuoteResult | ClaimResult;

/** Processes a scenario; throws InvalidInputError if any part of it is invalid. */
export function runScenario(input: unknown): { results: StepResult[] } {
  const { yearsWithMHPCO, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): StepResult => {
    if (step.op === 'quote') {
      const isFollowUp = policies.size > 0;
      policies.set(index, new Policy(step.items));
      return { premium: calculatePremium(step.items, { yearsWithMHPCO, isFollowUp }) };
    }
    const policy = policies.get(step.policy);
    if (!policy) {
      throw new InvalidInputError(
        `steps[${index}].policy does not refer to an earlier quote: ${step.policy}`,
      );
    }
    return policy.claim(step.damages);
  });

  return { results };
}
