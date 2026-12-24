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
  const policies = new Map<number, Policy>();

  const processQuote = (items: Item[], stepIndex: number): StepResult => {
    const premium = quotePremium(items, {
      yearsWithMHPCO: customer.yearsWithMHPCO,
      isFollowUp: policies.size > 0,
    });
    policies.set(stepIndex, new Policy(items));
    return { premium };
  };

  const processClaim = ({ policy: policyIndex, incident }: ClaimStep): StepResult => {
    const policy = policies.get(policyIndex);
    if (!policy) {
      throw new Error(`no policy was created by step ${policyIndex}`);
    }
    return policy.claim(incident.damages);
  };

  return steps.map((step, stepIndex) => {
    switch (step.op) {
      case 'quote':
        return processQuote(step.items, stepIndex);
      case 'claim':
        return processClaim(step);
      default:
        throw new Error(`unknown operation: ${(step as { op: unknown }).op}`);
    }
  });
}
