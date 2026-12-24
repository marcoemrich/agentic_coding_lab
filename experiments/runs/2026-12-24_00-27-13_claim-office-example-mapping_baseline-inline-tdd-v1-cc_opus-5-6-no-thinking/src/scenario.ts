import { Policy } from './policy';
import { quotePremium } from './premium';
import type { ClaimResult, ClaimStep, QuoteResult, QuoteStep, Scenario } from './types';

export function runScenario({ customer, steps }: Scenario): (QuoteResult | ClaimResult)[] {
  const policies = new Map<number, Policy>();

  const quote = ({ items }: QuoteStep, index: number): QuoteResult => {
    const isFollowUp = policies.size > 0;
    const premium = quotePremium(items, { yearsWithMHPCO: customer.yearsWithMHPCO, isFollowUp });
    policies.set(index, new Policy(items));
    return { premium };
  };

  const claim = ({ policy: policyIndex, incident }: ClaimStep): ClaimResult => {
    const policy = policies.get(policyIndex);
    if (!policy) throw new Error(`No policy was created by step ${policyIndex}`);
    return policy.claim(incident.damages);
  };

  return steps.map((step, index) => (step.op === 'quote' ? quote(step, index) : claim(step)));
}
