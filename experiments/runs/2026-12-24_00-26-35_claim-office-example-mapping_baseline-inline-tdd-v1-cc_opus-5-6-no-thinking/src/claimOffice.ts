import type { ClaimStep, QuoteStep, Scenario } from './parseScenario';
import { Policy, type ClaimResult } from './policy';
import { quotePremium } from './premium';

export interface QuoteResult {
  readonly premium: number;
}

export function processScenario({ yearsWithMHPCO, steps }: Scenario): (QuoteResult | ClaimResult)[] {
  const policies = new Map<number, Policy>();

  const quote = ({ items }: QuoteStep, stepIndex: number): QuoteResult => {
    const premium = quotePremium(items, { yearsWithMHPCO, isFollowUp: policies.size > 0 });
    policies.set(stepIndex, new Policy(items));
    return { premium };
  };

  const claim = ({ policy: policyIndex, damages }: ClaimStep): ClaimResult => {
    const policy = policies.get(policyIndex);
    if (!policy) throw new Error(`No policy was created by step ${policyIndex}`);
    return policy.claim(damages);
  };

  return steps.map((step, index) => (step.op === 'quote' ? quote(step, index) : claim(step)));
}
