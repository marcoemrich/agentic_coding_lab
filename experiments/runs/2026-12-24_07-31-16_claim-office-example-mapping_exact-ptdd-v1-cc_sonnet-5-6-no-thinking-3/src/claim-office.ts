import { settleClaim } from "./claim";
import type { Customer, Damage, Item } from "./item";
import { createPolicy, type Policy } from "./policy";
import { quotePremium } from "./premium";

export type { Item };

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: Customer;
  steps: (QuoteStep | ClaimStep)[];
}

export function runScenario(scenario: Scenario): { results: object[] } {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policies.get(step.policy) as Policy, step.incident.damages);
    }
    policies.set(index, createPolicy(step.items));
    return { premium: quotePremium(step.items, scenario.customer, index > 0) };
  });
  return { results };
}
