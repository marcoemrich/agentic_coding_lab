import { openPolicy, settleClaim, type Damage, type Policy, type Settlement } from "./claims.js";
import { quotePremium } from "./premium.js";
import type { Item } from "./price-list.js";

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
  customer: { yearsWithMHPCO: number };
  steps: (QuoteStep | ClaimStep)[];
}

export type StepResult = { premium: number } | Settlement;

function referencedPolicy(policies: Map<number, Policy>, claim: ClaimStep): Policy {
  const policy = policies.get(claim.policy);
  if (policy === undefined) throw new Error(`No policy was created by step ${claim.policy}`);
  return policy;
}

export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  return {
    results: scenario.steps.map((step, index) => {
      if (step.op === "claim") return settleClaim(referencedPolicy(policies, step), step.incident.damages);
      const premium = quotePremium(step.items, { yearsWithMHPCO, previousContracts: policies.size });
      policies.set(index, openPolicy(step.items));
      return { premium };
    }),
  };
}
