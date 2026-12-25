import { Item } from './catalog';
import { createPolicy, Damage, Policy, settleClaim } from './claim';
import { quotePremium } from './premium';

export type Step =
  | { op: 'quote'; items: Item[] }
  | { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export type Result = { premium: number } | { payout: number; remainingCap: number };

export function runScenario({ customer, steps }: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const context = { ...customer, isFirstContract: policies.size === 0 };
      policies.set(index, createPolicy(step.items));
      return { premium: quotePremium(step.items, context) };
    }
    if (step.op !== 'claim') throw new Error(`Unknown operation in step ${index}`);
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Step ${index}: no policy was created by step ${step.policy}`);
    const payout = settleClaim(policy, step.incident.damages);
    return { payout, remainingCap: policy.remainingCap };
  });

  return { results };
}
