import {
  computePremium,
  type Customer,
  type Item,
} from "./pricing.js";
import { policyCap, processClaim, type Incident } from "./claims.js";

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: Incident;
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

interface PolicyState {
  items: Item[];
  remainingCap: number;
}

function handleQuote(
  step: QuoteStep,
  scenario: Scenario,
  contractIndex: number,
): QuoteResult {
  const premium = computePremium(step.items, scenario.customer, contractIndex);
  return { premium };
}

function handleClaim(
  step: ClaimStep,
  policies: Map<number, PolicyState>,
): ClaimResult {
  const policy = policies.get(step.policy);
  if (!policy) {
    throw new Error(`Unknown policy index: ${step.policy}`);
  }
  const outcome = processClaim(policy.items, policy.remainingCap, step.incident);
  policy.remainingCap = outcome.remainingCap;
  return outcome;
}

export function runScenario(scenario: Scenario): { results: StepResult[] } {
  const results: StepResult[] = [];
  const policies = new Map<number, PolicyState>();
  let contractCount = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === "quote") {
      results.push(handleQuote(step, scenario, contractCount));
      policies.set(index, {
        items: step.items,
        remainingCap: policyCap(step.items),
      });
      contractCount += 1;
      return;
    }
    results.push(handleClaim(step, policies));
  });

  return { results };
}
