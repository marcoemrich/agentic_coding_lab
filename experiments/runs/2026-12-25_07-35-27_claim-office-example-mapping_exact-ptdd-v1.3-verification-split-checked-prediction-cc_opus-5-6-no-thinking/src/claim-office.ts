import { quotePremium } from "./premium.js";
import { issuePolicy, settleClaim } from "./reimbursement.js";
import type { Policy } from "./reimbursement.js";
import type { ClaimResult, QuoteResult, Scenario } from "./scenario.js";

export function processScenario({ customer, steps }: Scenario): {
  results: (QuoteResult | ClaimResult)[];
} {
  const policies: Policy[] = [];
  return {
    results: steps.map((step, index) => {
      if (step.op === "claim") {
        const policy = policies[step.policy];
        if (!policy) throw new Error(`No quote step created policy: ${step.policy}`);
        return settleClaim(policy, step.incident.damages);
      }
      const isFollowUp = policies.length > 0;
      policies[index] = issuePolicy(step.items);
      return { premium: quotePremium(step.items, customer, isFollowUp) };
    }),
  };
}
