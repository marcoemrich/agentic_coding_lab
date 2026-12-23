import { settleClaim } from "./claim.js";
import { openPolicy } from "./policy.js";
import type { Policy } from "./policy.js";
import { quotePremium } from "./premium.js";
import type { Scenario, StepResult } from "./scenario.js";

function referencedPolicy(policies: Map<number, Policy>, quoteStepIndex: number): Policy {
  const policy = policies.get(quoteStepIndex);
  if (policy === undefined) {
    throw new Error(`Step ${quoteStepIndex} did not create a policy`);
  }
  return policy;
}

export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const policies = new Map<number, Policy>();

  const results = scenario.steps.map((step, stepIndex) => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, { ...scenario.customer, previousContracts: policies.size });
      policies.set(stepIndex, openPolicy(step.items));
      return { premium };
    }
    return settleClaim(referencedPolicy(policies, step.policy), step.incident.damages);
  });

  return { results };
}
