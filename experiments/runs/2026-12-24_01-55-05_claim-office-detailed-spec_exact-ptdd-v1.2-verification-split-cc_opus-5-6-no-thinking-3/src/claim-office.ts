import type { Damage } from "./claim.js";
import { InvalidInputError } from "./invalid-input-error.js";
import type { Item } from "./item.js";
import { createPolicy, settleClaim, type ClaimResult, type Policy } from "./policy.js";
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

export interface QuoteResult {
  premium: number;
}

export function processScenario(scenario: Scenario): (QuoteResult | ClaimResult)[] {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  return scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(referencedPolicy(policies, step.policy), step.incident.damages);
    }
    const isFollowUp = policies.size > 0;
    policies.set(index, createPolicy(step.items));
    return { premium: quotePremium(step.items, { yearsWithMHPCO, isFollowUp }) };
  });
}

function referencedPolicy(policies: Map<number, Policy>, quoteStepIndex: number): Policy {
  const policy = policies.get(quoteStepIndex);
  if (!policy) throw new InvalidInputError(`no policy was created by step ${quoteStepIndex}`);
  return policy;
}
