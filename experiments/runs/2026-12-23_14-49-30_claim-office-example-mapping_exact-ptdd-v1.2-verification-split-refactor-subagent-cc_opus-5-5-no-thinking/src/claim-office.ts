import { claim, payoutCapOf } from "./claim.js";
import { quote } from "./quote.js";

export type Item = { type: string; material?: string; enchantment?: number; cursed?: boolean };
export type QuoteStep = { op: "quote"; items: Item[] };
export type Damage = { itemType: string; amount: number };
export type ClaimStep = { op: "claim"; policy: number; incident: { cause: string; damages: Damage[] } };
export type Step = QuoteStep | ClaimStep;
export type Customer = { yearsWithMHPCO: number };
export type Scenario = { customer: Customer; steps: Step[] };
export type QuoteResult = { premium: number };
export type ClaimResult = { payout: number; remainingCap: number };
export type Result = QuoteResult | ClaimResult;

function isFollowUpContract(earlierSteps: Step[]): boolean {
  return earlierSteps.some((earlier) => earlier.op === "quote");
}

export function runScenario(scenario: Scenario): { results: Result[] } {
  const remainingCaps = new Map<number, number>();
  return {
    results: scenario.steps.map((step, index) => {
      if (step.op === "quote") {
        return quote(step, scenario.customer, isFollowUpContract(scenario.steps.slice(0, index)));
      }
      const policyItems = (scenario.steps[step.policy] as QuoteStep).items;
      const result = claim(step, policyItems, remainingCaps.get(step.policy) ?? payoutCapOf(policyItems));
      remainingCaps.set(step.policy, result.remainingCap);
      return result;
    }),
  };
}
