import { Policy } from './policy.js';
import { calculatePremium } from './premium.js';
import type { ClaimResult, QuoteResult, Scenario } from './types.js';

/** Throws on the first invalid step, so invalid scenarios never yield partial results. */
export function runScenario({ customer, steps }: Scenario): (QuoteResult | ClaimResult)[] {
  const policies = new Map<number, Policy>();

  return steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = calculatePremium(step.items, {
        yearsWithMHPCO: customer.yearsWithMHPCO,
        isFollowUp: policies.size > 0,
      });
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`step ${step.policy} is not an earlier quote`);
    return policy.claim(step.incident.damages);
  });
}
