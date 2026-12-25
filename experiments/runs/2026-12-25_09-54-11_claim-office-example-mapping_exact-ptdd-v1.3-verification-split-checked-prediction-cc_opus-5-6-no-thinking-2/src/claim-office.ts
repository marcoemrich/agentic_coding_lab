import { settleClaim } from "./claim-settlement";
import type { Damage } from "./claim-settlement";
import type { Item } from "./item";
import { issuePolicy } from "./policy";
import type { Policy } from "./policy";
import { premiumFor } from "./premium";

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

function policyIssuedAt(stepIndex: number, policies: Map<number, Policy>): Policy {
  const policy = policies.get(stepIndex);
  if (!policy) throw new Error(`Unknown policy: ${stepIndex}`);
  return policy;
}

export function processScenario({ customer, steps }: Scenario) {
  const policies = new Map<number, Policy>();
  return {
    results: steps.map((step, index) => {
      if (step.op === "claim") {
        return settleClaim(policyIssuedAt(step.policy, policies), step.incident.damages);
      }
      const premium = premiumFor(step.items, { ...customer, hasEarlierContract: policies.size > 0 });
      policies.set(index, issuePolicy(step.items));
      return { premium };
    }),
  };
}
