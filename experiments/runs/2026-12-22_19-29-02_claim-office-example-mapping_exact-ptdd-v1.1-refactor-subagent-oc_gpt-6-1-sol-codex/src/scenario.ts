import { claim, createPolicy, quote, type Damage, type Item, type Policy } from './office.js';

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (
    | { op: 'quote'; items: Item[] }
    | { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } }
  )[];
}

export function executeScenario(scenario: Scenario) {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = quote(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    return claim(policies.get(step.policy)!, step.incident.damages);
  });
  return { results };
}
