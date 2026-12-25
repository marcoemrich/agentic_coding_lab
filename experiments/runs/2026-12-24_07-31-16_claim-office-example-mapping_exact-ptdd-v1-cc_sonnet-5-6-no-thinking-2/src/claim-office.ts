import { createPolicy, settleClaim, type Incident, type Policy } from "./claim.js";
import type { Item } from "./item.js";
import { quotePremium } from "./premium.js";

export type { Item };

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: Incident;
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (QuoteStep | ClaimStep)[];
}

export function processScenario(scenario: Scenario): { results: unknown[] } {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policies.get(step.policy)!, step.incident);
    }
    policies.set(index, createPolicy(step.items));
    return { premium: quotePremium(step.items, { yearsWithMHPCO, isFollowUpContract: index > 0 }) };
  });
  return { results };
}
