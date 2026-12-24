import { Policy, type Damage, type Settlement } from './policy.js';
import { quotePremium, type Item } from './premium.js';

interface QuoteStep {
  readonly op: 'quote';
  readonly items: readonly Item[];
}

interface ClaimStep {
  readonly op: 'claim';
  readonly policy: number;
  readonly incident: { readonly cause: string; readonly damages: readonly Damage[] };
}

export interface Scenario {
  readonly customer: { readonly yearsWithMHPCO: number };
  readonly steps: readonly (QuoteStep | ClaimStep)[];
}

export type Result = { readonly premium: number } | Settlement;

export function runScenario({ customer, steps }: Scenario): Result[] {
  const policies = new Map<number, Policy>();

  const quote = ({ items }: QuoteStep, index: number): Result => {
    const premium = quotePremium(items, { ...customer, isFollowUp: policies.size > 0 });
    policies.set(index, new Policy(items));
    return { premium };
  };

  const claim = ({ policy: policyIndex, incident }: ClaimStep): Result => {
    const policy = policies.get(policyIndex);
    if (!policy) {
      throw new Error(`Unknown policy: ${policyIndex}`);
    }
    return policy.claim(incident.damages);
  };

  return steps.map((step, index) => {
    switch (step.op) {
      case 'quote':
        return quote(step, index);
      case 'claim':
        return claim(step);
      default:
        throw new Error(`Unknown operation: ${(step as { op: unknown }).op}`);
    }
  });
}
