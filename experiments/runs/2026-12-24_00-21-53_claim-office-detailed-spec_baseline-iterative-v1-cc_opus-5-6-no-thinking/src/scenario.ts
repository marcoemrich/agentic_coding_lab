import { parseScenario } from './parse';
import { Policy } from './policy';
import { calculatePremium } from './premium';
import { InvalidInputError, type ClaimResult, type QuoteResult } from './types';

export interface ScenarioResult {
  results: (QuoteResult | ClaimResult)[];
}

/** Processes a whole scenario; throws InvalidInputError if any part of it is invalid. */
export function runScenario(input: unknown): ScenarioResult {
  const { yearsWithMHPCO, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = calculatePremium(step.items, {
        yearsWithMHPCO,
        isFollowUp: policies.size > 0,
      });
      policies.set(index, new Policy(step.items));
      return { premium };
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
}
