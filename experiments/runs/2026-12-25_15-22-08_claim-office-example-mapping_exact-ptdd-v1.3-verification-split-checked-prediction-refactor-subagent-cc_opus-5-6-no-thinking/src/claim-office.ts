import { type ClaimResult, settleClaim } from "./claim-settlement.js";
import type { Damage } from "./damage-assignment.js";
import type { Item } from "./item.js";
import { issuePolicy, type Policy } from "./policy.js";
import { quotePremium } from "./premium.js";

export type { ClaimResult } from "./claim-settlement.js";
export type { Damage } from "./damage-assignment.js";
export type { Item } from "./item.js";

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

function policyCreatedByStep(stepIndex: number, policiesByStep: Map<number, Policy>): Policy {
  const policy = policiesByStep.get(stepIndex);
  if (!policy) {
    throw new Error(`No policy was created by step ${stepIndex}`);
  }
  return policy;
}

export function processScenario(scenario: Scenario): { results: (QuoteResult | ClaimResult)[] } {
  const { yearsWithMHPCO } = scenario.customer;
  const policiesByStep = new Map<number, Policy>();
  return {
    results: scenario.steps.map((step, stepIndex) => {
      if (step.op === "claim") {
        return settleClaim(step.incident.damages, policyCreatedByStep(step.policy, policiesByStep));
      }
      const previousContracts = policiesByStep.size;
      policiesByStep.set(stepIndex, issuePolicy(step.items));
      return { premium: quotePremium(step.items, { yearsWithMHPCO, previousContracts }) };
    }),
  };
}
