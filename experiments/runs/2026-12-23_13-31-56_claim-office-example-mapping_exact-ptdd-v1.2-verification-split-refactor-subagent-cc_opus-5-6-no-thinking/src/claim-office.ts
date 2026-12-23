import { openPolicy, settleClaim, type ClaimResult, type Damage, type Policy } from "./claim";
import { calculatePremium } from "./premium";

export type { ClaimResult, Damage };

export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface QuoteStep {
  op: "quote";
  items: Item[];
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

export type StepResult = QuoteResult | ClaimResult;

export function processScenario(scenario: Scenario): { results: StepResult[] } {
  const policies = new Map<number, Policy>();
  return {
    results: scenario.steps.map((step, stepIndex) => {
      if (step.op === "claim") {
        return settleClaim(policyFromQuoteStep(policies, step.policy), step.incident.damages);
      }
      const premium = calculatePremium(step.items, {
        yearsWithMHPCO: scenario.customer.yearsWithMHPCO,
        hasEarlierContract: policies.size > 0,
      });
      policies.set(stepIndex, openPolicy(step.items));
      return { premium };
    }),
  };
}

function policyFromQuoteStep(policies: Map<number, Policy>, stepIndex: number): Policy {
  const policy = policies.get(stepIndex);
  if (!policy) {
    throw new Error(`Claim does not refer to an existing policy: ${stepIndex}`);
  }
  return policy;
}
