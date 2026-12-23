import { settleClaim, type ClaimResult, type Incident } from "./claim.js";
import type { Damage } from "./damage.js";
import type { Item } from "./item.js";
import { issuePolicy, type Policy } from "./policy.js";
import { quotePremium, type Customer } from "./premium.js";

export type { Damage, Item };

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: Incident;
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

type PoliciesByQuoteStep = Map<number, Policy>;

export function processScenario(scenario: Scenario): StepResult[] {
  const policies: PoliciesByQuoteStep = new Map();
  return scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policyCreatedBy(step.policy, policies), step.incident);
    }
    const isFollowUp = isFollowUpContract(policies);
    policies.set(index, issuePolicy(step.items));
    return { premium: quotePremium(step.items, scenario.customer, isFollowUp) };
  });
}

function isFollowUpContract(earlierPolicies: PoliciesByQuoteStep): boolean {
  return earlierPolicies.size > 0;
}

function policyCreatedBy(quoteStep: number, policies: PoliciesByQuoteStep): Policy {
  const policy = policies.get(quoteStep);
  if (!policy) {
    throw new Error(`no policy was created by step ${quoteStep}`);
  }
  return policy;
}
