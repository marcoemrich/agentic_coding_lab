import type { Result, Scenario } from './types.js';
import { computeQuote } from './pricing.js';
import { createPolicy, processClaim, type Policy } from './claims.js';

/**
 * Runs a whole scenario: processes the steps sequentially and returns one
 * result per step. Quote steps create policies that later claim steps can
 * refer to via the zero-based index of the quote step.
 */
export function runScenario(scenario: Scenario): Result[] {
  const results: Result[] = [];
  const policies = new Map<number, Policy>();
  let priorContracts = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      const { premium, insuranceSum } = computeQuote(scenario.customer, step.items, priorContracts);
      policies.set(index, createPolicy(step.items, insuranceSum));
      priorContracts += 1;
      results.push({ premium });
    } else {
      const policy = policies.get(step.policy);
      if (policy === undefined) {
        throw new Error(`claim refers to unknown policy at step ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    }
  });

  return results;
}
