import { createPolicy, processClaim } from './claims.js';
import { quotePremium } from './pricing.js';
import type { ClaimResult, Policy, QuoteResult, Scenario, Step, StepResult } from './types.js';

/**
 * Mutable state carried across the steps of one scenario: the policies
 * created by quote steps (keyed by step index) and the number of
 * contracts the customer has signed so far.
 */
class ScenarioState {
  private readonly policies = new Map<number, Policy>();
  private contracts = 0;

  constructor(private readonly scenario: Scenario) {}

  quote(step: Step & { op: 'quote' }, index: number): QuoteResult {
    const premium = quotePremium(step.items, {
      customer: this.scenario.customer,
      contractsSoFar: this.contracts,
    });
    this.policies.set(index, createPolicy(step.items));
    this.contracts += 1;
    return { premium };
  }

  claim(step: Step & { op: 'claim' }, index: number): ClaimResult {
    const policy = this.policies.get(step.policy);
    if (!policy) {
      throw new Error(`claim at step ${index} references unknown policy ${step.policy}`);
    }
    const { payout, remainingCap } = processClaim(policy, step.incident.damages);
    return { payout, remainingCap };
  }
}

/**
 * Process a full scenario: the single customer's steps in order.
 *
 * Quote steps create policies (tracked by step index) and count toward
 * the customer's contracts; claim steps are applied against the policy
 * created by the referenced quote step.
 */
export function runScenario(scenario: Scenario): StepResult[] {
  const state = new ScenarioState(scenario);
  return scenario.steps.map((step, index) =>
    step.op === 'quote' ? state.quote(step, index) : state.claim(step, index),
  );
}
