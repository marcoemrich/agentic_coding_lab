import { type Policy, openPolicy, processClaim } from "./claimSettlement.js";
import { isFollowUpContract, quotePremium } from "./premiumQuote.js";

export interface InsuredItem {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: "quote";
  items: InsuredItem[];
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

export interface Customer {
  yearsWithMHPCO: number;
}

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export interface ScenarioResults {
  results: (QuoteResult | ClaimResult)[];
}

export function runScenario(scenario: Scenario): ScenarioResults {
  const policies = new Map<number, Policy>();
  let precedingContracts = 0;
  const results = scenario.steps.map((step, index) => {
    if (step.op === "claim") {
      return processClaim(policies.get(step.policy) as Policy, step.incident.damages);
    }
    const premium = quotePremium(scenario.customer, isFollowUpContract(precedingContracts), step.items);
    precedingContracts += 1;
    policies.set(index, openPolicy(step.items));
    return { premium };
  });
  return { results };
}
