import { settleClaim, type Damage, type Settlement } from "./claim.js";
import type { Item } from "./item.js";
import { issuePolicy, type Policy } from "./policy.js";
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

export interface Scenario {
  customer: Customer;
  steps: (QuoteStep | ClaimStep)[];
}

export interface Quote {
  premium: number;
}

function policyQuotedAt(policies: Map<number, Policy>, stepIndex: number): Policy {
  const policy = policies.get(stepIndex);
  if (!policy) {
    throw new Error(`No policy was quoted at step ${stepIndex}`);
  }
  return policy;
}

export function processScenario({ customer, steps }: Scenario): { results: (Quote | Settlement)[] } {
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index) => {
    if (step.op === "claim") {
      return settleClaim(policyQuotedAt(policies, step.policy), step.incident.damages);
    }
    const isFollowUp = policies.size > 0;
    policies.set(index, issuePolicy(step.items));
    return { premium: quotePremium(step.items, customer, isFollowUp) };
  });
  return { results };
}
