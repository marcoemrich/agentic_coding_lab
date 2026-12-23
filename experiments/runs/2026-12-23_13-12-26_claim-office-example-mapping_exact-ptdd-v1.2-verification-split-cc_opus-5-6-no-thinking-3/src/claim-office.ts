import { Policy, type ClaimResult, type Damage } from "./policy.js";
import { quotePremium, type Customer } from "./premium.js";
import type { Item } from "./price-list.js";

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

export interface QuoteResult {
  premium: number;
}

export interface ScenarioResult {
  results: (QuoteResult | ClaimResult)[];
}

export function runScenario({ customer, steps }: Scenario): ScenarioResult {
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index): QuoteResult | ClaimResult => {
    if (step.op === "claim") {
      const policy = policies.get(step.policy);
      if (policy === undefined) {
        throw new Error(`No policy was created by step ${step.policy}`);
      }
      return policy.settleClaim(step.incident.damages);
    }
    const premium = quotePremium(step.items, customer, policies.size > 0);
    policies.set(index, new Policy(step.items));
    return { premium };
  });
  return { results };
}
