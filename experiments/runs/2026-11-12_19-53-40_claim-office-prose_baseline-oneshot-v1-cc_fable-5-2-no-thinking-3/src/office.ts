import { assessClaim, payoutCap } from './claims';
import type { Policy } from './claims';
import { insuranceSum, quotePremium } from './pricing';
import { InputError } from './types';
import type {
  ClaimResult,
  ClaimStep,
  Customer,
  QuoteResult,
  QuoteStep,
  Scenario,
  ScenarioResult,
} from './types';

/** Keeps the policies of the single customer of a scenario. */
export class ClaimOffice {
  // Keyed by the index of the quote step that created the policy.
  private readonly policies = new Map<number, Policy>();

  constructor(private readonly customer: Customer) {}

  /** Every quote concludes a contract; the first one of the scenario is the first insurance. */
  quote(stepIndex: number, step: QuoteStep): QuoteResult {
    const premium = quotePremium(step.items, {
      yearsWithMHPCO: this.customer.yearsWithMHPCO,
      previousContracts: this.policies.size,
    });
    this.policies.set(stepIndex, {
      items: step.items,
      remainingCap: payoutCap(insuranceSum(step.items)),
    });
    return { premium };
  }

  claim(stepIndex: number, step: ClaimStep): ClaimResult {
    const policy = this.policies.get(step.policy);
    if (!policy) {
      throw new InputError(
        `steps[${stepIndex}].policy: step ${step.policy} is not an earlier quote step`,
      );
    }
    const result = assessClaim(policy, step.incident.damages);
    policy.remainingCap = result.remainingCap;
    return result;
  }
}

export function runScenario(scenario: Scenario): ScenarioResult {
  const office = new ClaimOffice(scenario.customer);
  const results = scenario.steps.map((step, index) =>
    step.op === 'quote' ? office.quote(index, step) : office.claim(index, step),
  );
  return { results };
}
