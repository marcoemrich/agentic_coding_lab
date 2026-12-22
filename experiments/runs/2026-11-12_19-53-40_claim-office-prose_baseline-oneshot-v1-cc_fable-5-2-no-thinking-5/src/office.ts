import { issuePolicy, settleClaim, type ClaimSettlement, type Policy } from './claim';
import { quotePremium } from './quote';
import { InvalidScenarioError, type ClaimStep, type Customer, type QuoteStep, type Scenario } from './scenario';

export interface QuoteResult {
  readonly premium: number;
}

export type StepResult = QuoteResult | ClaimSettlement;

export interface ScenarioResults {
  readonly results: readonly StepResult[];
}

/**
 * The claim office's books for one customer: every quote creates a policy,
 * filed under the index of the step that created it.
 */
class ClaimOffice {
  private readonly policiesByStep = new Map<number, Policy>();

  constructor(private readonly customer: Customer) {}

  quote(step: QuoteStep, stepIndex: number): QuoteResult {
    const premium = quotePremium(step.items, {
      yearsWithMHPCO: this.customer.yearsWithMHPCO,
      previousContracts: this.policiesByStep.size,
    });
    this.policiesByStep.set(stepIndex, issuePolicy(step.items));
    return { premium };
  }

  claim(step: ClaimStep, stepIndex: number): ClaimSettlement {
    const policy = this.policiesByStep.get(step.policy);
    if (policy === undefined) {
      throw new InvalidScenarioError(
        `steps[${stepIndex}].policy must be the index of an earlier quote step, but was ${step.policy}`,
      );
    }
    const settlement = settleClaim(policy, step.damages);
    this.policiesByStep.set(step.policy, { ...policy, remainingCap: settlement.remainingCap });
    return settlement;
  }
}

/** Processes the steps of a scenario in order, yielding one result per step. */
export function processScenario(scenario: Scenario): ScenarioResults {
  const office = new ClaimOffice(scenario.customer);
  const results = scenario.steps.map((step, index) =>
    step.op === 'quote' ? office.quote(step, index) : office.claim(step, index),
  );
  return { results };
}
