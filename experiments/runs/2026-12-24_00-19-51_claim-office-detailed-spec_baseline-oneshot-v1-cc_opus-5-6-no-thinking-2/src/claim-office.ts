import { Policy } from "./policy";
import { calculatePremium } from "./premium";
import { InvalidInputError, parseScenario, type ClaimStep } from "./scenario";

export type Result = { premium: number } | { payout: number; remainingCap: number };

function processClaim(step: ClaimStep, policies: Map<number, Policy>): Result {
  const policy = policies.get(step.policy);
  if (!policy) {
    throw new InvalidInputError(`step ${step.policy} is not an earlier quote`);
  }
  const payout = policy.claim(step.incident.damages);
  return { payout, remainingCap: policy.remainingCap };
}

/** Processes a whole scenario; throws InvalidInputError if any part of it is invalid. */
export function processScenario(input: unknown): { results: Result[] } {
  const { customer, steps } = parseScenario(input);
  const policies = new Map<number, Policy>();

  const results = steps.map((step, index): Result => {
    if (step.op === "claim") return processClaim(step, policies);
    const premium = calculatePremium(step.items, {
      years: customer.yearsWithMHPCO,
      hasEarlierQuote: policies.size > 0,
    });
    policies.set(index, new Policy(step.items));
    return { premium };
  });
  return { results };
}
