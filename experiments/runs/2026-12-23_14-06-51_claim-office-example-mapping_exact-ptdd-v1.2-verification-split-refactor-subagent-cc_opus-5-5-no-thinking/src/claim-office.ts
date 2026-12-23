import { openPolicy, processClaim, type DamageInput, type Policy } from "./claim.js";
import type { ItemInput } from "./catalogue.js";
import { quotePremium, type Customer } from "./premium.js";

export type { ItemInput } from "./catalogue.js";
export type { Customer } from "./premium.js";
export type { DamageInput } from "./claim.js";
export type QuoteStep = { op: "quote"; items: ItemInput[] };
export type ClaimStep = { op: "claim"; policy: number; incident: { cause: string; damages: DamageInput[] } };
export type Scenario = { customer: Customer; steps: (QuoteStep | ClaimStep)[] };
export type StepResult = { premium: number } | { payout: number; remainingCap: number };

/** Customers receive the follow-up discount on each contract after their first. */
const isFollowUpContract = (earlierContracts: number): boolean => earlierContracts > 0;

export function runScenario(scenario: Scenario): { results: StepResult[] } {
  let earlierContracts = 0;
  const policies = new Map<number, Policy>();
  const results = scenario.steps.map((step, index): StepResult => {
    if (step.op === "claim") {
      const policy = policies.get(step.policy) as Policy;
      const payout = processClaim(policy, step.incident.damages);
      return { payout, remainingCap: policy.remainingCap };
    }
    const premium = quotePremium(step.items, scenario.customer, isFollowUpContract(earlierContracts));
    policies.set(index, openPolicy(step.items));
    earlierContracts += 1;
    return { premium };
  });
  return { results };
}
