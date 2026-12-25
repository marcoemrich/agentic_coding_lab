import { Item } from './catalog.js';
import { ClaimResult, Damage, Policy, createPolicy, settleClaim } from './claim.js';
import { quotePremium } from './premium.js';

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
      const premium = quotePremium(step.items, { ...customer, previousContracts: policies.size });
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    if (step.op !== 'claim') throw new Error(`Unknown operation in step ${index}`);
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`Step ${index}: no policy was created by step ${step.policy}`);
    return settleClaim(policy, step.incident.damages);
  });
  return { results };
}
