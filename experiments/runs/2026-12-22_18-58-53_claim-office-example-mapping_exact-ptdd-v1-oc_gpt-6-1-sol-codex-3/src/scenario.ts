import { quotePremium, type Item } from "./office.js";
import { createPolicy, processClaim, type Incident, type Policy } from "./policy.js";

export type Scenario = {
  customer: { yearsWithMHPCO: number };
  steps: ({ op: "quote"; items: Item[] } | { op: "claim"; policy: number; incident: Incident })[];
};

export function runScenario(scenario: Scenario) {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") return processClaim(policies.get(step.policy)!, step.incident);
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, policies.size);
    policies.set(index, createPolicy(step.items));
    return { premium };
  });
  return { results };
}
