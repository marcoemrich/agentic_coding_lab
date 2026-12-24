import type { Item } from './catalog';
import { Policy, type ClaimResult, type Damage } from './policy';
import { quotePremium } from './premium';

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

export function processScenario({ customer, steps }: Scenario): StepResult[] {
  if (!Number.isInteger(customer?.yearsWithMHPCO) || !Array.isArray(steps)) {
    throw new Error('A scenario needs customer.yearsWithMHPCO and a steps array');
  }
  const policies = new Map<number, Policy>();

  const quote = ({ items }: QuoteStep, index: number): StepResult => {
    const isFollowUp = policies.size > 0;
    policies.set(index, new Policy(items));
    return { premium: quotePremium(items, { yearsWithMHPCO: customer.yearsWithMHPCO, isFollowUp }) };
  };

  const claim = ({ policy: policyIndex, incident }: ClaimStep): StepResult => {
    const policy = policies.get(policyIndex);
    if (!policy) throw new Error(`No policy was created by step ${policyIndex}`);
    return policy.claim(incident.damages);
  };

  return steps.map((step, index) => {
    switch (step.op) {
      case 'quote': return quote(step, index);
      case 'claim': return claim(step);
      default: throw new Error(`Unknown operation: ${(step as { op: unknown }).op}`);
    }
  });
}
