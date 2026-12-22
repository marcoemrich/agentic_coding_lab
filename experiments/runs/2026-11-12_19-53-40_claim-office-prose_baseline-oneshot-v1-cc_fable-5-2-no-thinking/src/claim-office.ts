import { issuePolicy, settleClaim, type ClaimSettlement, type Policy } from './claim';
import { quotePremium } from './quote';
import { ScenarioError, parseScenario, type ClaimStep, type Customer, type QuoteStep, type Scenario } from './scenario';

export interface QuoteResult {
  premium: number;
}

export type ClaimResult = ClaimSettlement;

export type StepResult = QuoteResult | ClaimResult;

/** The books of the MHPCO for a single customer. */
class ClaimOffice {
  /** Policies by the index of the quote step that created them. */
  private readonly policies = new Map<number, Policy>();

  constructor(private readonly customer: Customer) {}

  quote(step: QuoteStep, stepIndex: number): QuoteResult {
    const premium = quotePremium(step.items, {
      yearsWithMHPCO: this.customer.yearsWithMHPCO,
      firstInsurance: this.policies.size === 0,
    });
    this.policies.set(stepIndex, issuePolicy(step.items));
    return { premium };
  }

  claim(step: ClaimStep, stepIndex: number): ClaimResult {
    const policy = this.policies.get(step.policy);
    if (policy === undefined) {
      throw new ScenarioError(
        `steps[${stepIndex}].policy ${step.policy} does not refer to an earlier quote step`,
      );
    }
    const settlement = settleClaim(policy, step.incident);
    this.policies.set(step.policy, { ...policy, remainingCap: settlement.remainingCap });
    return settlement;
  }
}

export function runScenario(scenario: Scenario): StepResult[] {
  const office = new ClaimOffice(scenario.customer);
  return scenario.steps.map((step, index) =>
    step.op === 'quote' ? office.quote(step, index) : office.claim(step, index),
  );
}

/** Turns a scenario JSON document into the JSON document with its results. */
export function processDocument(input: string): string {
  let document: unknown;
  try {
    document = JSON.parse(input);
  } catch {
    throw new ScenarioError('The scenario is not valid JSON');
  }
  return JSON.stringify({ results: runScenario(parseScenario(document)) });
}
