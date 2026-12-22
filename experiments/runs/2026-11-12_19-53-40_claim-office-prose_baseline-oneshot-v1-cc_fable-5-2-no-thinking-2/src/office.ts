import { issuePolicy, settleClaim, type Policy } from './claim';
import type { ClaimStep, Customer, QuoteStep, Scenario, ScenarioOutput, StepResult } from './model';
import { quotePremium } from './quote';

export class ScenarioError extends Error {}

// Every quote concludes a contract: the first quote of a scenario is the
// customer's first insurance, every later one a follow-up contract.
class ClaimOffice {
  private readonly policies = new Map<number, Policy>();

  constructor(private readonly customer: Customer) {}

  quote(stepIndex: number, step: QuoteStep): StepResult {
    const premium = quotePremium(step.items, {
      yearsWithMHPCO: this.customer.yearsWithMHPCO,
      earlierContracts: this.policies.size,
    });
    this.policies.set(stepIndex, issuePolicy(step.items));
    return { premium };
  }

  claim(stepIndex: number, step: ClaimStep): StepResult {
    const policy = this.policies.get(step.policy);
    if (policy === undefined) {
      throw new ScenarioError(`steps[${stepIndex}].policy: step ${step.policy} is not an earlier quote step`);
    }
    const result = settleClaim(policy, step.incident);
    this.policies.set(step.policy, { ...policy, remainingCap: result.remainingCap });
    return result;
  }
}

export function runScenario(scenario: Scenario): ScenarioOutput {
  const office = new ClaimOffice(scenario.customer);
  const results = scenario.steps.map((step, index) =>
    step.op === 'quote' ? office.quote(index, step) : office.claim(index, step),
  );
  return { results };
}
