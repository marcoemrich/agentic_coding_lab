import { coverageCap, processClaim, type Damage } from "./claim-settlement.js";
import { quotePremium, type CustomerHistory, type QuoteItem } from "./quote-pricing.js";

export type { Damage, QuoteItem };

export interface QuoteStep {
  op: "quote";
  items: QuoteItem[];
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

export interface ScenarioOutput {
  results: unknown[];
}

export function runScenario(scenario: Scenario): ScenarioOutput {
  const remainingCapByPolicy = new Map<number, number>();
  const results = scenario.steps.map((step, stepIndex) =>
    step.op === "claim"
      ? settleClaim(step, scenario.steps, remainingCapByPolicy)
      : { premium: quotePremium(step.items, customerHistoryAtQuote(scenario.customer, stepIndex)) },
  );
  return { results };
}

function settleClaim(
  claim: ClaimStep,
  steps: Scenario["steps"],
  remainingCapByPolicy: Map<number, number>,
): { payout: number; remainingCap: number } {
  const policy = steps[claim.policy] as QuoteStep;
  const capBeforeClaim = remainingCapByPolicy.get(claim.policy) ?? coverageCap(policy.items);
  const result = processClaim(policy.items, claim.incident.damages, capBeforeClaim);
  remainingCapByPolicy.set(claim.policy, result.remainingCap);
  return result;
}

function customerHistoryAtQuote(customer: Scenario["customer"], stepIndex: number): CustomerHistory {
  return {
    yearsWithMHPCO: customer.yearsWithMHPCO,
    isFollowUpContract: stepIndex > 0,
  };
}
