import type { Item } from './catalog';
import { Policy, type ClaimResult, type Damage } from './policy';
import { calculatePremium } from './premium';

interface QuoteStep {
  op: 'quote';
  items: Item[];
}

interface ClaimStep {
  op: 'claim';
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: (QuoteStep | ClaimStep)[];
}

export type StepResult = { premium: number } | ClaimResult;

/** Processes all steps in order; throws on the first invalid one, so results are all or nothing. */
export function processScenario({ customer, steps }: Scenario): StepResult[] {
  if (!Number.isFinite(customer?.yearsWithMHPCO) || !Array.isArray(steps)) {
    throw new Error('A scenario needs customer.yearsWithMHPCO and a steps array');
  }
  const policies = new Map<number, Policy>();

  function quote({ items }: QuoteStep, stepIndex: number): StepResult {
    const isFollowUp = policies.size > 0;
    policies.set(stepIndex, new Policy(items));
    return { premium: calculatePremium(items, { ...customer, isFollowUp }) };
  }

  function claim({ policy: policyIndex, incident }: ClaimStep): StepResult {
    const policy = policies.get(policyIndex);
    if (!policy) {
      throw new Error(`No policy was created by step ${policyIndex}`);
    }
    return policy.claim(incident.damages);
  }

  return steps.map((step, stepIndex) => {
    switch (step.op) {
      case 'quote':
        return quote(step, stepIndex);
      case 'claim':
        return claim(step);
      default:
        throw new Error(`Unknown operation in step ${stepIndex}`);
    }
  });
}
