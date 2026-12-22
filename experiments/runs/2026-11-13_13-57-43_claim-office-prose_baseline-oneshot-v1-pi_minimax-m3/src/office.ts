/**
 * Scenario runner: processes the sequence of operations of a scenario and
 * returns the corresponding results.
 */

import { Policy, processClaim } from './claims.js';
import { quote } from './pricing.js';
import type { ClaimResult, QuoteResult, Scenario, ScenarioResult, StepResult } from './types.js';

/**
 * Runs a scenario.
 *
 * Steps are processed sequentially. Every quote step creates a policy; claim
 * steps refer to a policy via the zero-based index of the quote step that
 * created it.
 */
export function runScenario(scenario: Scenario): ScenarioResult {
  const results: StepResult[] = [];

  /** Policies in the order in which they were created. */
  const policies: Policy[] = [];
  /** Index of the step that created each policy (same order as `policies`). */
  const policySteps: number[] = [];
  /** Number of contracts the customer has concluded so far. */
  let contractNumber = 0;

  scenario.steps.forEach((step, stepIndex) => {
    if (step.op === 'quote') {
      contractNumber += 1;
      const { premium } = quote(step.items, scenario.customer, contractNumber);

      const policy = new Policy(step.items);
      policies.push(policy);
      policySteps.push(stepIndex);

      results.push({ premium } as QuoteResult);
      return;
    }

    if (step.op === 'claim') {
      const policy = resolvePolicy(step.policy, policies, policySteps, scenario.steps);
      const outcome = processClaim(policy, step.incident);
      results.push({ payout: outcome.payout, remainingCap: outcome.remainingCap } as ClaimResult);
      return;
    }

    throw new Error(`Unknown operation: ${JSON.stringify(step)}`);
  });

  return { results };
}

/**
 * Resolves the policy referenced by a claim step.
 *
 * The reference may either be the index of the quote step inside the whole
 * step sequence or the index of the quote step among all quote steps. Both
 * are accepted: the step index wins if it points at a quote step.
 */
function resolvePolicy(
  reference: number,
  policies: Policy[],
  policySteps: number[],
  steps: Scenario['steps'],
): Policy {
  if (Number.isInteger(reference) && reference >= 0) {
    const asStepIndex = policySteps.indexOf(reference);
    if (asStepIndex >= 0) {
      return policies[asStepIndex];
    }
    if (reference < policies.length) {
      return policies[reference];
    }
  }
  throw new Error(`No policy for claim referencing index ${reference}`);
}
