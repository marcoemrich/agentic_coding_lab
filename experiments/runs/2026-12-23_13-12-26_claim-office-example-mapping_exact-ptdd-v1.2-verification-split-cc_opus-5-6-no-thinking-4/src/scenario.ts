import { type ClaimResult, type Damage, settleClaim } from "./claim.js";
import type { Item } from "./item.js";
import { openPolicy, type Policy } from "./policy.js";
import { premiumOf } from "./premium.js";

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

export interface QuoteResult {
  premium: number;
}

export function runScenario({ customer, steps }: Scenario) {
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index): QuoteResult | ClaimResult => {
    if (step.op === "claim") {
      const policy = policies.get(step.policy);
      if (policy === undefined) throw new Error(`No policy created by step ${step.policy}`);
      return settleClaim(policy, step.incident.damages);
    }
    const premium = premiumOf(step.items, { ...customer, previousContracts: policies.size });
    policies.set(index, openPolicy(step.items));
    return { premium };
  });
  return { results };
}
