import { openPolicy, settleClaim, type Policy } from './claim';
import { computePremium } from './premium';
import { parseScenario, type ClaimStep } from './scenario';

export type Result = { premium: number } | { payout: number; remainingCap: number };

function processClaim(policies: Map<number, Policy>, step: ClaimStep): Result {
  const policy = policies.get(step.policy);
  if (!policy) throw new Error(`step ${step.policy} is not an earlier quote with a policy`);
  const settlement = settleClaim(policy, step.damages);
  policies.set(step.policy, settlement.policy);
  return { payout: settlement.payout, remainingCap: settlement.policy.remainingCap };
}

/** Processes a whole scenario; throws on any invalid input. */
export function processScenario(input: unknown): { results: Result[] } {
  const { yearsWithMHPCO, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): Result => {
    if (step.op === 'claim') return processClaim(policies, step);
    const premium = computePremium(step.items, {
      yearsWithMHPCO,
      hasEarlierQuote: policies.size > 0,
    });
    policies.set(index, openPolicy(step.items));
    return { premium };
  });
  return { results };
}
