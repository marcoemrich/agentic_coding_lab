import type { Item } from "./items.js";
import { quotePremium } from "./premium.js";
import { settleClaim, type Damage } from "./claims.js";
import { createPolicy, type Policy } from "./policies.js";

export type Scenario = {
  customer: { yearsWithMHPCO: number };
  steps: ({ op: "quote"; items: Item[] } | {
    op: "claim"; policy: number;
    incident: { cause: string; damages: Damage[] };
  })[];
};

export function processScenario(scenario: Scenario) {
  const policies = new Map<number, Policy>();
  let previousContracts = 0;
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policies.get(step.policy)!, step.incident.damages);
    }
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, previousContracts);
    policies.set(index, createPolicy(step.items));
    previousContracts += 1;
    return { premium };
  });
  return { results };
}
