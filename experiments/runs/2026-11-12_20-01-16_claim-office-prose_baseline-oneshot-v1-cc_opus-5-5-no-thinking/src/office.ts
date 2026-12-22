import { Policy } from './claim.js';
import { quotePremium } from './quote.js';
import { Result, Scenario } from './types.js';

export function runScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  let contracts = 0;

  const results = scenario.steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, {
        customer: scenario.customer,
        previousContracts: contracts,
      });
      contracts++;
      policies.set(index, new Policy(step.items));
      return { premium };
    }
    if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`Step ${index}: no policy at step ${step.policy}`);
      return policy.claim(step.incident);
    }
    throw new Error(`Step ${index}: unknown op ${(step as { op: string }).op}`);
  });

  return { results };
}
