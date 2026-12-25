import { Policy, type Damage } from "./claims.js";
import { quotePremium } from "./premium.js";
import type { Item } from "./tariff.js";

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
  customer: { yearsWithMHPCO: number };
  steps: (QuoteStep | ClaimStep)[];
}

export function processScenario(scenario: Scenario): { results: unknown[] } {
  const policies = new Map<number, Policy>();
  return {
    results: scenario.steps.map((step, index) => {
      if (step.op === "claim") {
        return policies.get(step.policy)!.claim(step.incident.damages);
      }
      policies.set(index, new Policy(step.items));
      return { premium: quotePremium(step.items, { ...scenario.customer, isFollowUpContract: index > 0 }) };
    }),
  };
}
