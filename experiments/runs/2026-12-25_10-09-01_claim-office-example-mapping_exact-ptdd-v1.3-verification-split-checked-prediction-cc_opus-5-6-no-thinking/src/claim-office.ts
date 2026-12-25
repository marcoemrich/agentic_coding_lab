import type { Damage } from "./claim.js";
import type { Item } from "./item.js";
import { issuePolicy, settleClaim, type ClaimResult, type Policy } from "./policy.js";
import { quotePremium, type Customer } from "./premium.js";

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
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export type StepResult = QuoteResult | ClaimResult;

export function processScenario(scenario: Scenario): StepResult[] {
  const policies: Policy[] = [];
  return scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policyOf(step, policies), step.incident.damages);
    }
    policies[index] = issuePolicy(step.items);
    return { premium: quotePremium(step.items, scenario.customer, index > 0) };
  });
}

function policyOf(claim: ClaimStep, policies: Policy[]): Policy {
  const policy = policies[claim.policy];
  if (!policy) {
    throw new Error(`no policy was created by step ${claim.policy}`);
  }
  return policy;
}
