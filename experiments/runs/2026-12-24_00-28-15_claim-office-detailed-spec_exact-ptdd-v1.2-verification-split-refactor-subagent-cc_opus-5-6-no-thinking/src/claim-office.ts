import { quotePremium } from "./premium";
import { settleClaim } from "./claim-settlement";
import { createPolicy, type Policy } from "./policy";
import type { Scenario, StepResult } from "./scenario";

export function runScenario(scenario: Scenario): StepResult[] {
  const policies: Policy[] = [];
  return scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policies[step.policy], step.incident.damages);
    }
    const isFollowUpContract = policies.length > 0;
    policies[index] = createPolicy(step.items);
    return { premium: quotePremium(step.items, scenario.customer, isFollowUpContract) };
  });
}
