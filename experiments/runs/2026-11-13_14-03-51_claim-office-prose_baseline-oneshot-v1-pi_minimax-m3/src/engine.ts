import { processClaim, policyCap } from "./claims.js";
import { computePremium, policyInsuranceSum } from "./pricing.js";
import {
  ClaimResult,
  Item,
  Policy,
  QuoteResult,
  Result,
  Scenario,
  ScenarioOutput,
  Step,
} from "./types.js";

function isQuote(step: Step): step is Extract<Step, { op: "quote" }> {
  return step.op === "quote";
}

function isClaim(step: Step): step is Extract<Step, { op: "claim" }> {
  return step.op === "claim";
}

/** Create the policy of a quote step. */
function createPolicy(items: Item[]): Policy {
  const insuranceSum = policyInsuranceSum(items);
  return { items, insuranceSum, remainingCap: policyCap(insuranceSum) };
}

/** Handle a quote step: quote the premium and remember the policy. */
function handleQuote(
  step: Extract<Step, { op: "quote" }>,
  scenario: Scenario,
  contractsBefore: number,
): { result: QuoteResult; policy: Policy } {
  const premium = computePremium(step.items, {
    yearsWithMHPCO: scenario.customer.yearsWithMHPCO,
    contractsBefore,
  });
  return { result: { premium }, policy: createPolicy(step.items) };
}

/** Handle a claim step: process the incident against the policy. */
function handleClaim(step: Extract<Step, { op: "claim" }>, policy: Policy): ClaimResult {
  const { payout, remainingCap } = processClaim(policy, step.incident.damages);
  return { payout, remainingCap };
}

/**
 * Run a scenario: quote premiums and process claims against the policies the
 * quotes created. Steps are processed in order; a claim refers to its policy
 * by the zero-based index of the quote step that created it.
 */
export function runScenario(scenario: Scenario): ScenarioOutput {
  const results: Result[] = [];
  const policies = new Map<number, Policy>();
  let contractsBefore = 0;

  for (let index = 0; index < scenario.steps.length; index += 1) {
    const step = scenario.steps[index];

    if (isQuote(step)) {
      const { result, policy } = handleQuote(step, scenario, contractsBefore);
      policies.set(index, policy);
      contractsBefore += 1;
      results.push(result);
      continue;
    }

    if (isClaim(step)) {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`no policy for step ${step.policy}`);
      }
      results.push(handleClaim(step, policy));
      continue;
    }

    throw new Error(`unknown operation: ${(step as { op: string }).op}`);
  }

  return { results };
}
