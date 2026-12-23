import type { Damage } from "./damage-coverage.js";
import type { Item } from "./item.js";
import { issuePolicy, settleClaim, type ClaimResult, type Policy } from "./policy.js";
import { quotePremium } from "./quote-premium.js";

export interface Customer {
  yearsWithMHPCO: number;
}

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

export type StepResult = QuoteResult | ClaimResult;

export function processScenario(scenario: Scenario): StepResult[] {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  return scenario.steps.map((step, stepIndex) => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, {
        yearsWithMHPCO,
        previousContracts: policies.size,
      });
      policies.set(stepIndex, issuePolicy(step.items));
      return { premium };
    }
    return settleClaim(policyFromEarlierQuote(policies, step.policy), step.incident.damages);
  });
}

function policyFromEarlierQuote(policies: Map<number, Policy>, quoteStepIndex: number): Policy {
  const policy = policies.get(quoteStepIndex);
  if (!policy) {
    throw new Error(`Policy ${quoteStepIndex} was not created by an earlier quote`);
  }
  return policy;
}
