import { createPolicy, processClaim, quotePolicy } from './claims';
import type { ClaimStep, Policy, Result, Scenario, Step } from './types';

export function processScenario(scenario: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  const results: Result[] = [];
  let quoteCount = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      const policy = createPolicy(step.items, scenario.customer);
      policies.set(index, policy);
      results.push(quotePolicy(step.items, scenario.customer, quoteCount === 0));
      quoteCount += 1;
      return;
    }
    results.push(processClaimStep(step, policies));
  });

  return { results };
}

function processClaimStep(
  step: ClaimStep,
  policies: Map<number, Policy>,
): Result {
  const policy = policies.get(step.policy);
  if (policy === undefined) {
    throw new Error(`Unknown policy step index: ${step.policy}`);
  }
  return processClaim(policy, step.incident);
}

export function processSteps(steps: Step[], scenario: Scenario): Result[] {
  return processScenario({ ...scenario, steps }).results;
}
