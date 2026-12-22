import { createPolicy, processClaim } from "./domain/claims.js";
import { quote } from "./domain/pricing.js";
import type { Policy, Scenario, ScenarioOutput, StepResult } from "./domain/types.js";

/** Runs a whole scenario and returns the result of every step, in order. */
export function runScenario(scenario: Scenario): ScenarioOutput {
  const results: StepResult[] = [];
  const policies = new Map<number, Policy>();
  const quoteSteps: number[] = [];
  let contractNumber = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === "quote") {
      contractNumber += 1;
      quoteSteps.push(index);
      const outcome = quote(step.items, {
        yearsWithMHPCO: scenario.customer.yearsWithMHPCO,
        contractNumber,
      });
      policies.set(index, createPolicy(outcome.insuranceSum, step.items));
      results.push({ premium: outcome.premium });
      return;
    }

    const byStepIndex = policies.get(step.policy);
    const ordinalStep = quoteSteps[step.policy];
    const byQuoteOrdinal = ordinalStep === undefined ? undefined : policies.get(ordinalStep);
    const policy = byStepIndex ?? byQuoteOrdinal;
    if (policy === undefined) {
      throw new Error(`Unknown policy reference ${step.policy} at step ${index}`);
    }
    const outcome = processClaim(policy, step.incident);
    policy.remainingCap = outcome.remainingCap;
    results.push({ payout: outcome.payout, remainingCap: outcome.remainingCap });
  });

  return { results };
}
