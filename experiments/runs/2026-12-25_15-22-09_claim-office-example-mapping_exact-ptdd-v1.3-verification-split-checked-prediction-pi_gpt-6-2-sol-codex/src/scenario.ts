import { initialCap, settleClaim, type Damage, type Policy } from './policy.js';
import { quotePremium } from './premium.js';
import type { Item } from './catalogue.js';

interface QuoteStep {
  op: 'quote';
  items: Item[];
}

interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (QuoteStep | ClaimStep)[];
}

export function runScenario(scenario: Scenario) {
  const policies = new Map<number, Policy>();
  return scenario.steps.map((step, index) => {
    if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
      const result = settleClaim(policy, step.incident.damages);
      policy.remainingCap = result.remainingCap;
      return result;
    }
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0);
    policies.set(index, { items: step.items, remainingCap: initialCap(step.items) });
    return { premium };
  });
}
