import { settleClaim, type ClaimResult, type Damage } from "./claim.js";
import { openPolicy, type Policy } from "./policy.js";
import { quotePremium, type Customer } from "./premium.js";
import type { Item } from "./price-list.js";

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

/** Claims refer to a policy by the index of the quote step that created it. */
function referencedPolicy(policies: Map<number, Policy>, quoteStepIndex: number): Policy {
  const policy = policies.get(quoteStepIndex);
  if (!policy) {
    throw new Error(`Claim references an unknown policy: ${quoteStepIndex}`);
  }
  return policy;
}

export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(referencedPolicy(policies, step.policy), step.incident.damages);
    }
    const premium = quotePremium(step.items, scenario.customer, policies.size > 0);
    policies.set(index, openPolicy(step.items));
    return { premium };
  });
  return { results };
}
