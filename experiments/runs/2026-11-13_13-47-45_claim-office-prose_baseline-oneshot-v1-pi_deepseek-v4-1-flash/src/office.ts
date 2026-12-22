import { ClaimStep, QuoteStep, Scenario, ScenarioResult, StepResult } from "./types.js";
import { quotePremium } from "./premium.js";
import { initialCap, settleClaim } from "./claims.js";

const quoteStepOf = (scenario: Scenario, index: number): QuoteStep => {
  const step = scenario.steps[index];
  if (!step || step.op !== "quote") {
    throw new Error(`policy ${index} does not refer to a quote step`);
  }
  return step;
};

/**
 * Processes a scenario's steps in order. The first quote is the customer's
 * first contract; every later quote receives the follow-up discount. Claim
 * steps draw down the cap of the policy created by the quote step they name.
 */
export const runScenario = (scenario: Scenario): ScenarioResult => {
  const remainingCapByPolicy = new Map<number, number>();
  let quotesSoFar = 0;

  const results: StepResult[] = scenario.steps.map((step, index) => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, scenario.customer, quotesSoFar > 0);
      quotesSoFar += 1;
      remainingCapByPolicy.set(index, initialCap(step.items));
      return { premium };
    }
    return claimResult(step, scenario, remainingCapByPolicy);
  });

  return { results };
};

const claimResult = (
  step: ClaimStep,
  scenario: Scenario,
  remainingCapByPolicy: Map<number, number>,
): StepResult => {
  const policy = quoteStepOf(scenario, step.policy);
  const remainingCap = remainingCapByPolicy.get(step.policy) ?? initialCap(policy.items);
  const outcome = settleClaim(step.incident.damages, policy.items, remainingCap);
  remainingCapByPolicy.set(step.policy, outcome.remainingCap);
  return outcome;
};
