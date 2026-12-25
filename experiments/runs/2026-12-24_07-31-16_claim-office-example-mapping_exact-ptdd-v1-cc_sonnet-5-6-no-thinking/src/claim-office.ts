import { openPolicy, settleClaim, type Damage, type Policy } from "./claim";
import { quotePremium, type Item } from "./premium";

export type Step =
  | { op: "quote"; items: Item[] }
  | { op: "claim"; policy: number; incident: { cause: string; damages: Damage[] } };

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export function processScenario(scenario: Scenario): { results: object[] } {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policies.get(step.policy) as Policy, step.incident.damages);
    }
    policies.set(index, openPolicy(step.items));
    return { premium: quotePremium(step.items, { yearsWithMHPCO, isFollowUp: index > 0 }) };
  });
  return { results };
}
