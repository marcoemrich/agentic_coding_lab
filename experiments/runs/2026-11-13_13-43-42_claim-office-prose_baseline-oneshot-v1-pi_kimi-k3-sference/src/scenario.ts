import { Policy } from './claim.js';
import { computeQuote } from './quote.js';
import { Scenario, StepResult } from './types.js';

export function runScenario(scenario: Scenario): { results: StepResult[] } {
  const results: StepResult[] = [];
  const policies = new Map<number, Policy>();
  let contractCount = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      const { premium, insuranceSum } = computeQuote(step.items, scenario.customer, contractCount);
      contractCount += 1;
      policies.set(index, new Policy(step.items, insuranceSum));
      results.push({ premium });
    } else {
      const policy = policies.get(step.policy);
      if (policy === undefined) {
        throw new Error(`No policy created by step ${step.policy}`);
      }
      results.push(policy.processClaim(step.incident));
    }
  });

  return { results };
}
