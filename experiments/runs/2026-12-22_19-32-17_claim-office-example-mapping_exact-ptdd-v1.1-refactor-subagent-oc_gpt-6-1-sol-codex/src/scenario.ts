import { quotePremium, type Item } from "./premium.js";
import { processClaim } from "./claims.js";
import { createPolicy, type Policy } from "./policy.js";

type Step = { op: "quote"; items: Item[] } | { op: "claim"; policy: number; incident: { cause: string; damages: { itemType: string; amount: number }[] } };

export function processScenario(scenario: { customer: { yearsWithMHPCO: number }; steps: Step[] }) {
  const policies = new Map<number, Policy>();
  return scenario.steps.map((step, index) => {
    if (step.op === "claim") return processClaim(policies.get(step.policy)!, step.incident.damages);
    const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, policies.size > 0);
    policies.set(index, createPolicy(step.items));
    return { premium };
  });
}
