import { Policy, type ClaimResult } from './policy.js';
import { calculatePremium } from './premium.js';
import { parseScenario } from './scenario.js';

export type StepResult = { premium: number } | ClaimResult;

/** Processes all steps in order. Throws on any invalid input, yielding no partial results. */
export function processScenario(input: unknown): { results: StepResult[] } {
  const { yearsWithMHPCO, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): StepResult => {
    if (step.op === 'quote') {
      const premium = calculatePremium(step.items, { yearsWithMHPCO, hasEarlierQuote: policies.size > 0 });
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`step ${step.policy} is not an earlier quote`);
    return policy.claim(step.damages);
  });
  return { results };
}
