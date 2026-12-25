import { Item } from './catalog';
import { ClaimResult, Damage, Policy, createPolicy, settleClaim } from './claims';
import { quotePremium } from './premium';

export type Step =
  | { op: 'quote'; items: Item[] }
  | { op: 'claim'; policy: number; incident: { cause: string; damages: Damage[] } };

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export type Result = { premium: number } | ClaimResult;

export function runScenario({ customer, steps }: Scenario): { results: Result[] } {
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index): Result => {
    if (step.op === 'quote') {
      const isFirst = policies.size === 0;
      policies.set(index, createPolicy(step.items));
      return { premium: quotePremium(step.items, { ...customer, isFirst }) };
    }
    if (step.op !== 'claim') throw new Error(`step ${index}: unknown op`);
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`step ${index}: no policy at step ${step.policy}`);
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
