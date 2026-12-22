/** Sequential scenario execution: quotes create policies, claims consume them. */
import { createPolicy, processClaim } from './claims';
import type { Policy } from './claims';
import { InvalidScenarioError } from './errors';
import { quote } from './pricing';
import type { ClaimStep, QuoteStep, Result, Scenario, Step } from './types';

const ZERO = 0;

export interface ScenarioOutcome {
  results: Result[];
}

function isQuote(step: Step): step is QuoteStep {
  return step.op === 'quote';
}

function requirePolicy(policies: Map<number, Policy>, index: number, stepIndex: number): Policy {
  const policy = policies.get(index);
  if (!policy) {
    throw new InvalidScenarioError(
      `claim at step ${stepIndex} references unknown policy ${index}`,
    );
  }
  return policy;
}

export function runScenario(scenario: Scenario): ScenarioOutcome {
  const policies = new Map<number, Policy>();
  const results: Result[] = [];
  let contractIndex = ZERO;

  scenario.steps.forEach((step, stepIndex) => {
    if (isQuote(step)) {
      const items = step.items ?? [];
      const { premium } = quote(items, { customer: scenario.customer, contractIndex });
      policies.set(stepIndex, createPolicy(items));
      contractIndex += 1;
      results.push({ premium });
      return;
    }
    const claim = step as ClaimStep;
    const policy = requirePolicy(policies, claim.policy, stepIndex);
    results.push(processClaim(policy, claim.incident));
  });

  return { results };
}
