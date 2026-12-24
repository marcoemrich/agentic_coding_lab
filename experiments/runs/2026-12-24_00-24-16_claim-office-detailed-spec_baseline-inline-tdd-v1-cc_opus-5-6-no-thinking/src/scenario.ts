import type { Item } from './catalog.js';
import { Policy, type ClaimResult, type Damage } from './policy.js';
import { calculatePremium } from './premium.js';

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (QuoteStep | ClaimStep)[];
}

export type StepResult = { premium: number } | ClaimResult;

export function processScenario({ customer, steps }: Scenario): { results: StepResult[] } {
  const policies = new Map<number, Policy>();

  const quote = (step: QuoteStep, index: number): StepResult => {
    const hasEarlierQuote = policies.size > 0;
    const premium = calculatePremium(step.items, { yearsWithMHPCO: customer.yearsWithMHPCO, hasEarlierQuote });
    policies.set(index, new Policy(step.items));
    return { premium };
  };

  const claim = (step: ClaimStep): StepResult => {
    const policy = policies.get(step.policy);
    if (!policy) {
      throw new Error(`No policy was created by step ${step.policy}`);
    }
    return policy.claim(step.incident.damages);
  };

  const results = steps.map((step, index) => {
    switch (step.op) {
      case 'quote':
        return quote(step, index);
      case 'claim':
        return claim(step);
      default:
        throw new Error(`Unknown operation in step ${index}`);
    }
  });
  return { results };
}
