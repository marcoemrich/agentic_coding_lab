import { createPolicy, processClaim, type Policy } from './claims.js';
import { quotePremium } from './pricing.js';
import type { ClaimStep, Result, Scenario, Step } from './types.js';

export function runScenario(scenario: Scenario): Result[] {
  const policies = new Map<number, Policy>();
  const results: Result[] = [];
  let quoteCount = 0;

  scenario.steps.forEach((step: Step, index: number) => {
    if (step.op === 'quote') {
      const quote = quotePremium(step.items, scenario.customer, quoteCount);
      policies.set(index, createPolicy(step.items, quote.insuranceSum));
      results.push({ premium: quote.premium });
      quoteCount += 1;
    } else {
      results.push(handleClaim(step, policies));
    }
  });

  return results;
}

function handleClaim(step: ClaimStep, policies: Map<number, Policy>): Result {
  const policy = policies.get(step.policy);
  if (!policy) {
    throw new Error(`Claim refers to unknown policy index: ${step.policy}`);
  }
  const outcome = processClaim(policy, step.incident.damages);
  return { payout: outcome.payout, remainingCap: outcome.remainingCap };
}
