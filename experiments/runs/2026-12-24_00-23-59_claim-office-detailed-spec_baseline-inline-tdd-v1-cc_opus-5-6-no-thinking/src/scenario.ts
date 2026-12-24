import type { Scenario } from './input.js';
import { Policy, type ClaimResult } from './policy.js';
import { calculatePremium } from './premium.js';

export type StepResult = { premium: number } | ClaimResult;

export function processScenario({ yearsWithMHPCO, steps }: Scenario): StepResult[] {
  const policies = new Map<number, Policy>();

  return steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = calculatePremium(step.items, { yearsWithMHPCO, isFollowUp: policies.size > 0 });
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) {
      throw new Error(`Step ${step.policy} did not create a policy`);
    }
    return policy.claim(step.damages);
  });
}
