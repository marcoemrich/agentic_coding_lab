import { settleClaim } from "./claim.js";
import { assertKnownItemType } from "./items.js";
import { quotePremium } from "./premium.js";
import { createPolicy } from "./policy.js";
import type { Policy } from "./policy.js";
import type { Item, Scenario, StepResult } from "./scenario.js";

export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const { customer, steps } = scenario;
  const policiesByStep: Policy[] = [];
  const results = steps.map((step, index) => {
    if (step.op === "claim") {
      const policy = policyCreatedByStep(policiesByStep, step.policy);
      return settleClaim(policy, step.incident.damages);
    }
    assertValidQuote(step.items);
    const isFollowUpContract = policiesByStep.length > 0;
    policiesByStep[index] = createPolicy(step.items);
    return { premium: quotePremium(step.items, customer, isFollowUpContract) };
  });
  return { results };
}

function assertValidQuote(items: Item[]): void {
  items.forEach((item) => assertKnownItemType(item.type));
}

function policyCreatedByStep(policiesByStep: Policy[], stepIndex: number): Policy {
  const policy = policiesByStep[stepIndex];
  if (policy === undefined) {
    throw new Error(`No policy was created by step ${stepIndex}`);
  }
  return policy;
}
