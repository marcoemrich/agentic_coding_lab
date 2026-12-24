import { parseScenario } from './parse';
import { Policy, type ClaimResult } from './policy';
import { calculatePremium } from './premium';

export type StepResult = { premium: number } | ClaimResult;

/** Processes a whole scenario; throws on any invalid input, so there are no partial results. */
export function processScenario(input: unknown): { results: StepResult[] } {
  const { yearsWithMHPCO, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): StepResult => {
    if (step.op === 'quote') {
      const premium = calculatePremium(step.items, {
        yearsWithMHPCO,
        isFollowUp: policies.size > 0,
      });
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`steps[${index}]: step ${step.policy} is not an earlier quote`);
    return policy.claim(step.damages);
  });

  return { results };
}
