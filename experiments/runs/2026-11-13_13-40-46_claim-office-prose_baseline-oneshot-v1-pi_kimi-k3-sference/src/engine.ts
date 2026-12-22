import { processClaim } from './claim.js';
import { insuranceSum, quotePremium } from './quote.js';
import type { Policy, Scenario, StepResult } from './types.js';

const CAP_MULTIPLE = 2; // total payout per policy is capped at twice the insurance sum

export function runScenario(scenario: Scenario): { results: StepResult[] } {
  const { customer, steps } = scenario;
  const policies = new Map<number, Policy>();
  const results: StepResult[] = [];

  steps.forEach((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(customer, step.items, policies.size);
      policies.set(index, {
        items: step.items,
        insuranceSum: insuranceSum(step.items),
        cap: CAP_MULTIPLE * insuranceSum(step.items),
        paidOut: 0,
      });
      results.push({ premium });
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`Claim refers to unknown policy step index: ${step.policy}`);
      }
      const { payout, remainingCap } = processClaim(policy, step.incident.damages);
      results.push({ payout, remainingCap });
    }
  });

  return { results };
}
