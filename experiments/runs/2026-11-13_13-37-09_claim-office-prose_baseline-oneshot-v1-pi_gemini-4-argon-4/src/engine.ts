import { processClaim } from './claim.js';
import { createQuote } from './quote.js';
import { Policy, ScenarioInput, ScenarioOutput, StepResult } from './types.js';

export function executeScenario(input: ScenarioInput): ScenarioOutput {
  const policies = new Map<number, Policy>();
  let quoteCount = 0;
  const results: StepResult[] = [];

  for (let index = 0; index < input.steps.length; index++) {
    const step = input.steps[index];
    if (step.op === 'quote') {
      const isFirstContract = quoteCount === 0;
      const { premium, policy } = createQuote(step.items, input.customer, isFirstContract);
      policies.set(index, policy);
      quoteCount += 1;
      results.push({ premium });
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`Invalid policy reference: ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    }
  }

  return { results };
}
