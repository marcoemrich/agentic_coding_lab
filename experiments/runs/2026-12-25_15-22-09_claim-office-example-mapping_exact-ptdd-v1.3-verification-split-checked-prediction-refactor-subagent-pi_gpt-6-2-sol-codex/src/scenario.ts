import { issuePolicy, settleClaim } from './policy.js';
import type { Damage, Item, Policy } from './policy.js';

type Claim = { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };
type Quote = { op: 'quote'; items: Item[] };
type Scenario = { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] };

export function runScenario(scenario: Scenario) {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  return { results: scenario.steps.map((step, index) => {
    if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`Unknown policy: ${step.policy}`);
      const { payout, remainingCap } = settleClaim(policy, step.incident.damages);
      return { payout, remainingCap };
    }
    const { premium, policy } = issuePolicy(step.items, yearsWithMHPCO, policies.size > 0);
    policies.set(index, policy);
    return { premium };
  }) };
}
