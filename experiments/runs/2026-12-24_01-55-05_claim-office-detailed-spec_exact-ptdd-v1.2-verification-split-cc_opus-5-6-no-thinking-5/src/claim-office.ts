import type { Item } from "./catalogue.js";
import { settleClaim } from "./claim.js";
import type { ClaimResult, Damage } from "./claim.js";
import { createPolicy } from "./policy.js";
import type { Policy } from "./policy.js";
import { quotePremium } from "./premium.js";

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

export type StepResult = { premium: number } | ClaimResult;

export function runScenario(scenario: Scenario): StepResult[] {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  return scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      const policy = policies.get(step.policy);
      if (!policy) throw new Error(`No policy was created by step ${step.policy}`);
      return settleClaim(policy, step.incident.damages);
    }
    const isFollowUp = policies.size > 0;
    policies.set(index, createPolicy(step.items));
    return { premium: quotePremium(step.items, { yearsWithMHPCO, isFollowUp }) };
  });
}
