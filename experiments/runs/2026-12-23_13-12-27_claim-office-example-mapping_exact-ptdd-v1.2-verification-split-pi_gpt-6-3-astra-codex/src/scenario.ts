import { premium, type Item } from './office.js';
import { issuePolicy, type Damage } from './policy.js';

type Quote = { op: 'quote'; items: Item[] };
type Claim = { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };
type Scenario = { customer: { yearsWithMHPCO: number }; steps: (Quote | Claim)[] };

export function run({ customer, steps }: Scenario) {
  const policies = new Map<number, ReturnType<typeof issuePolicy>>();
  const results = steps.map((step, index) => {
    if (step.op === 'quote') {
      const price = premium(step.items, customer.yearsWithMHPCO, policies.size > 0);
      policies.set(index, issuePolicy(step.items));
      return { premium: price };
    }
    return policies.get(step.policy)!.claim(step.incident.damages);
  });
  return { results };
}
