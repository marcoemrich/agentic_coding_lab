import { createPolicy, settleClaim, type Policy } from './claim';
import { quotePremium } from './quote';
import type {
  ClaimResult,
  ClaimStep,
  Customer,
  QuoteResult,
  QuoteStep,
  Scenario,
  ScenarioResult,
} from './types';

export class ClaimOffice {
  // Policies by the index of the quote step that created them.
  private readonly policies = new Map<number, Policy>();

  constructor(private readonly customer: Customer) {}

  quote(stepIndex: number, step: QuoteStep): QuoteResult {
    const premium = quotePremium(step.items, {
      yearsWithMHPCO: this.customer.yearsWithMHPCO,
      previousContracts: this.policies.size,
    });
    this.policies.set(stepIndex, createPolicy(step.items));
    return { premium };
  }

  claim(stepIndex: number, step: ClaimStep): ClaimResult {
    const policy = this.policies.get(step.policy);
    if (policy === undefined) {
      throw new Error(
        `steps[${stepIndex}].policy: step ${step.policy} is not an earlier quote step`,
      );
    }
    const result = settleClaim(policy, step.incident);
    this.policies.set(step.policy, { ...policy, remainingCap: result.remainingCap });
    return result;
  }
}

export function processScenario(scenario: Scenario): ScenarioResult {
  const office = new ClaimOffice(scenario.customer);
  const results = scenario.steps.map((step, index) =>
    step.op === 'quote' ? office.quote(index, step) : office.claim(index, step),
  );
  return { results };
}
