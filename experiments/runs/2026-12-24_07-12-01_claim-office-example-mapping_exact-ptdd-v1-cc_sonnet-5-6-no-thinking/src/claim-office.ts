import { openPolicy, settleClaim, type ClaimResult, type Damage, type Policy } from "./claim.js";
import type { Item } from "./item.js";
import { quotePremium } from "./premium.js";

interface QuoteStep {
  op: "quote";
  items: Item[];
}

interface ClaimStep {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (QuoteStep | ClaimStep)[];
}

export type StepResult = { premium: number } | ClaimResult;

export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  return {
    results: scenario.steps.map((step, index) => {
      if (step.op === "claim") return settleClaim(policies.get(step.policy)!, step.incident.damages);
      const history = { yearsWithMHPCO, previousContracts: policies.size };
      policies.set(index, openPolicy(step.items));
      return { premium: quotePremium(step.items, history) };
    }),
  };
}
