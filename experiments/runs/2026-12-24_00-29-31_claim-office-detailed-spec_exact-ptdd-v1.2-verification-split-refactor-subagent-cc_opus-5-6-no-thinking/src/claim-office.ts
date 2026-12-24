import { settleClaim } from "./claim.js";
import { createPolicy, type Policy } from "./policy.js";
import { quotePremium } from "./premium.js";
import type { ClaimResult, ClaimStep, QuoteResult, Scenario } from "./scenario.js";

export type * from "./scenario.js";

// Every quote creates a policy, so an existing policy means an earlier contract in this scenario.
function isFollowUpContract(earlierPolicies: Map<number, Policy>): boolean {
  return earlierPolicies.size > 0;
}

function processClaim(step: ClaimStep, policies: Map<number, Policy>): ClaimResult {
  const policy = policies.get(step.policy);
  if (!policy) {
    throw new Error(`step ${step.policy} created no policy`);
  }
  const { payout, policy: policyAfterClaim } = settleClaim(step.incident.damages, policy);
  policies.set(step.policy, policyAfterClaim);
  return { payout, remainingCap: policyAfterClaim.remainingCap };
}

export function runScenario({ customer, steps }: Scenario): {
  results: (QuoteResult | ClaimResult)[];
} {
  const policies = new Map<number, Policy>();
  return {
    results: steps.map((step, index) => {
      if (step.op === "quote") {
        const premium = quotePremium(step.items, customer, isFollowUpContract(policies));
        policies.set(index, createPolicy(step.items));
        return { premium };
      }
      return processClaim(step, policies);
    }),
  };
}
