/**
 * Scenario runner: processes a sequence of quote/claim steps for a customer.
 */

import {
  Customer,
  Item,
  Incident,
  Policy,
  createPolicy,
  processClaim,
  quotePremium,
  QuoteResult,
  ClaimResult,
} from './claimOffice';

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type StepResult = QuoteResult | ClaimResult;

export function runScenario(scenario: Scenario): StepResult[] {
  const results: StepResult[] = [];
  /** Policies indexed by the zero-based step index of their quote step. */
  const policies = new Map<number, Policy>();
  let contractCount = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      results.push({
        premium: quotePremium(step.items, scenario.customer, contractCount),
      });
      policies.set(index, createPolicy(step.items));
      contractCount += 1;
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`claim refers to unknown policy step ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    }
  });

  return results;
}
