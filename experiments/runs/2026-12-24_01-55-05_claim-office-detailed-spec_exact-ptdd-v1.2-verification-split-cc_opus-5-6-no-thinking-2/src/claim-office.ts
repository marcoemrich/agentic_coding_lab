import type { Item } from "./catalogue";
import { settleClaim } from "./claim";
import type { ClaimResult, Damage } from "./claim";
import { openPolicy } from "./policy";
import type { Policy } from "./policy";
import { quotePremium } from "./premium";

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export type StepResult = QuoteResult | ClaimResult;

function policyOf(claim: ClaimStep, policies: Map<number, Policy>): Policy {
  const policy = policies.get(claim.policy);
  if (!policy) {
    throw new Error(`No policy was created by step ${claim.policy}`);
  }
  return policy;
}

export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policyOf(step, policies), step.incident.damages);
    }
    const earlierQuotes = policies.size;
    policies.set(index, openPolicy(step.items));
    return { premium: quotePremium(step.items, { yearsWithMHPCO, earlierQuotes }) };
  });
  return { results };
}
