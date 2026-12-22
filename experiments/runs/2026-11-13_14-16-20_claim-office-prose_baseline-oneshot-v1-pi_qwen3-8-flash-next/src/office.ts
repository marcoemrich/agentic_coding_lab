/**
 * MHPCO Claim Office — scenario orchestration.
 *
 * Processes a scenario's steps sequentially.  Quote steps create policies
 * (addressable by their zero-based step index) and number the customer's
 * contracts; claim steps settle a damage event against one of them.
 */

import type { ClaimResult, QuoteResult, Result, Scenario, Step } from './types.js';
import { quotePremium } from './quote.js';
import { createPolicy, processClaim, type Policy } from './claim.js';

export function runScenario(scenario: Scenario): Result[] {
  const policies = new Map<number, Policy>();
  let contractNumber = 0;
  const results: Result[] = [];

  scenario.steps.forEach((step: Step, stepIndex: number) => {
    if (step.op === 'quote') {
      const premium = quotePremium(scenario.customer, step.items, contractNumber);
      contractNumber += 1;
      policies.set(stepIndex, createPolicy(step.items));
      results.push({ premium } satisfies QuoteResult);
    } else if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(
          `Claim step ${stepIndex} references unknown policy ${step.policy}; ` +
            'every claim must refer to an earlier quote step by its step index.',
        );
      }
      const outcome = processClaim(policy, step.incident);
      results.push({ payout: outcome.payout, remainingCap: outcome.remainingCap } satisfies ClaimResult);
    } else {
      throw new Error(`Unknown op: ${(step as { op: string }).op}`);
    }
  });

  return results;
}
