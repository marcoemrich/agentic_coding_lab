import { settleClaim } from "./claim";
import { createPolicy, type Policy } from "./policy";
import { quotePremium } from "./premium";
import type { Scenario, StepResult } from "./scenario";

function policyOfEarlierQuote(
  policiesByStepIndex: ReadonlyMap<number, Policy>,
  quoteStepIndex: number,
): Policy {
  const policy = policiesByStepIndex.get(quoteStepIndex);
  if (policy === undefined) {
    throw new Error(`No policy created by an earlier quote at step ${quoteStepIndex}`);
  }
  return policy;
}

export function processScenario(scenario: Scenario): StepResult[] {
  const policiesByStepIndex = new Map<number, Policy>();
  return scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      const policy = policyOfEarlierQuote(policiesByStepIndex, step.policy);
      return settleClaim(policy, step.incident.damages);
    }
    const isFollowUp = policiesByStepIndex.size > 0;
    policiesByStepIndex.set(index, createPolicy(step.items));
    return { premium: quotePremium(step.items, scenario.customer, isFollowUp) };
  });
}
