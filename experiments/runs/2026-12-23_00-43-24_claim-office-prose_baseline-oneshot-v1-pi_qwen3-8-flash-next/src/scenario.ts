/**
 * Sequential processing of a scenario: quote steps create policies and
 * premium results, claim steps draw against the referenced policy.
 */
import { createPolicy, processClaim, type Policy } from "./claims";
import { insuranceSum, quotePremium } from "./pricing";
import type {
  ClaimStep,
  Customer,
  QuoteStep,
  Scenario,
  ScenarioOutput,
  StepResult,
} from "./types";

export function processScenario(scenario: Scenario): ScenarioOutput {
  const policies: Policy[] = [];
  const results: StepResult[] = [];
  for (const step of scenario.steps) {
    const result =
      step.op === "quote"
        ? handleQuote(step, scenario.customer, policies)
        : handleClaim(step, policies);
    results.push(result);
  }
  return { results };
}

function handleQuote(
  step: QuoteStep,
  customer: Customer,
  policies: Policy[],
): StepResult {
  const contractIndex = policies.length;
  const premium = quotePremium(step.items, customer, contractIndex);
  policies.push(createPolicy(step.items, insuranceSum(step.items)));
  return { premium };
}

function handleClaim(step: ClaimStep, policies: Policy[]): StepResult {
  const policy = policies[step.policy];
  if (policy === undefined) {
    throw new Error(`Claim refers to unknown policy index: ${step.policy}`);
  }
  return processClaim(policy, step.incident);
}