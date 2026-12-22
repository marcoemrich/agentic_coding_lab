import { processClaim } from './claim.js';
import { createQuote, type PolicyState } from './quote.js';
import type { ScenarioInput, ScenarioOutput, StepResult } from './types.js';

export function processScenario(input: ScenarioInput): ScenarioOutput {
  const policies = new Map<number, PolicyState>();
  const results: StepResult[] = [];
  let quoteCount = 0;

  for (let i = 0; i < input.steps.length; i++) {
    const step = input.steps[i];
    if (step.op === 'quote') {
      const isFirstContract = quoteCount === 0;
      quoteCount += 1;
      const { premium, policy } = createQuote(input.customer, step.items, isFirstContract);
      policies.set(i, policy);
      results.push({ premium });
    } else if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`No policy found at step index ${step.policy}`);
      }
      const claimResult = processClaim(policy, step.incident);
      results.push(claimResult);
    }
  }

  return { results };
}
