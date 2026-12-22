import type { Customer } from "./customer.js";
import type { Item } from "./item.js";
import { type ClaimSettlement, type Damage, type Policy, issuePolicy, settleClaim } from "./claim.js";
import { quotePremium } from "./premium.js";

export type { Damage } from "./claim.js";
export type { Customer } from "./customer.js";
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

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ScenarioOutput {
  results: (QuoteResult | ClaimSettlement)[];
}

export function processScenario(scenario: Scenario): ScenarioOutput {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policies.get(step.policy) as Policy, step.incident.damages);
    }
    const isFollowUpContract = policies.size > 0;
    policies.set(index, issuePolicy(step.items));
    return { premium: quotePremium(step.items, { ...scenario.customer, isFollowUpContract }) };
  });
  return { results };
}
