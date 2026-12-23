import { settleClaim } from "./claim-settlement.js";
import type { Damage } from "./damage-reimbursement.js";
import type { Customer } from "./policy-modifiers.js";
import { issuePolicy, type Policy } from "./policy.js";
import { calculatePremium } from "./premium.js";
import type { Item } from "./price-list.js";

export type { Damage, Item };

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

export type StepResult = QuoteResult | ClaimResult;

export interface ScenarioResults {
  results: StepResult[];
}

/** The scenario's policies, keyed by the index of the quote step that created them. */
type PoliciesByStep = Map<number, Policy>;

export function processScenario({ customer, steps }: Scenario): ScenarioResults {
  const policies: PoliciesByStep = new Map();
  const results = steps.map((step, stepIndex) =>
    step.op === "claim"
      ? processClaim(step, policies)
      : processQuote(step, stepIndex, customer, policies),
  );
  return { results };
}

function processQuote(
  { items }: QuoteStep,
  stepIndex: number,
  customer: Customer,
  policies: PoliciesByStep,
): QuoteResult {
  const previousContracts = policies.size;
  const premium = calculatePremium(items, customer, previousContracts);
  policies.set(stepIndex, issuePolicy(items));
  return { premium };
}

function processClaim(claim: ClaimStep, policies: PoliciesByStep): ClaimResult {
  const policy = policyCreatedByStep(policies, claim.policy);
  const { payout, policyAfterClaim } = settleClaim(policy, claim.incident.damages);
  policies.set(claim.policy, policyAfterClaim);
  return { payout, remainingCap: policyAfterClaim.remainingCap };
}

function policyCreatedByStep(policies: PoliciesByStep, stepIndex: number): Policy {
  const policy = policies.get(stepIndex);
  if (!policy) {
    throw new Error(`No policy was created by step ${stepIndex}`);
  }
  return policy;
}
