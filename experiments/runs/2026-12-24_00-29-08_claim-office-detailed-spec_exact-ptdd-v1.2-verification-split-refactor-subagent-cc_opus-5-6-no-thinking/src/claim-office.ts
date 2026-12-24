import { settleClaim } from "./claim.js";
import type { ClaimResult } from "./claim.js";
import type { Damage } from "./damage.js";
import type { Item } from "./item.js";
import { issuePolicy } from "./policy.js";
import { PolicyRegister } from "./policy-register.js";
import { calculatePremium } from "./premium.js";

export type { ClaimResult } from "./claim.js";
export type { Damage } from "./damage.js";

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

export interface QuoteResult {
  premium: number;
}

export function processScenario(scenario: Scenario): (QuoteResult | ClaimResult)[] {
  const { yearsWithMHPCO } = scenario.customer;
  const policies = new PolicyRegister();
  return scenario.steps.map((step, stepIndex) =>
    step.op === "claim"
      ? processClaim(step, policies)
      : processQuote(step, stepIndex, yearsWithMHPCO, policies),
  );
}

function processQuote(
  { items }: QuoteStep,
  stepIndex: number,
  yearsWithMHPCO: number,
  policies: PolicyRegister,
): QuoteResult {
  const premium = calculatePremium(items, { yearsWithMHPCO, earlierQuotes: policies.policyCount });
  policies.register(stepIndex, issuePolicy(items));
  return { premium };
}

function processClaim({ policy, incident }: ClaimStep, policies: PolicyRegister): ClaimResult {
  const claimResult = settleClaim(policies.policyCreatedBy(policy), incident.damages);
  policies.updateRemainingCap(policy, claimResult.remainingCap);
  return claimResult;
}
