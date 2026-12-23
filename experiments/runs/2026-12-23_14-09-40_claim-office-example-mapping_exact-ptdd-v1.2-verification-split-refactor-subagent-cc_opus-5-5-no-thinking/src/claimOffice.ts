import { payoutCap, processClaim } from "./claimSettlement.js";
import { quotePremium } from "./premium.js";

export interface QuoteItem {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: "quote";
  items: QuoteItem[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type StepResult = QuoteResult | ClaimResult;

/** An issued policy keeps track of how much of its payout cap is still available. */
interface Policy {
  items: QuoteItem[];
  remainingCap: number;
}

function issuePolicy(items: QuoteItem[]): Policy {
  return { items, remainingCap: payoutCap(items) };
}

/** Policies are referenced by the index of the quote step that issued them. */
export function runScenario(scenario: Scenario): { results: StepResult[] } {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new Map<number, Policy>();
  return {
    results: scenario.steps.map((step, stepIndex) => {
      if (step.op === "quote") {
        const premium = quotePremium(step.items, { yearsWithMHPCO, previousContracts: policies.size });
        policies.set(stepIndex, issuePolicy(step.items));
        return { premium };
      }
      const policy = policies.get(step.policy) as Policy;
      const result = processClaim(step, policy.items, policy.remainingCap);
      policy.remainingCap = result.remainingCap;
      return result;
    }),
  };
}
