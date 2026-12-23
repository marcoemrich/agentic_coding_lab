import { openPolicy, settleClaim } from './policy.js';
import { quotePremium } from './premium.js';

export interface Item {
  type: string;
  cursed?: boolean;
  enchantment?: number;
  material?: string;
}

export interface Damage {
  itemType: string;
  amount: number;
}

interface QuoteStep { op: 'quote'; items: Item[] }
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
  const policies = new Map<number, ReturnType<typeof openPolicy>>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, openPolicy(step.items));
      return { premium };
    }
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
