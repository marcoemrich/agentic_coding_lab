import { Policy, type ClaimResult } from './policy.js';
import { quotePremium } from './premium.js';
import type { ClaimStep, QuoteStep, Scenario } from './types.js';

export type StepResult = { premium: number } | ClaimResult;

export function processScenario({ customer, steps }: Scenario): StepResult[] {
  const policies = new Map<number, Policy>();

  const quote = ({ items }: QuoteStep, stepIndex: number): StepResult => {
    const isFollowUp = policies.size > 0;
    policies.set(stepIndex, new Policy(items));
    return { premium: quotePremium(items, { ...customer, isFollowUp }) };
  };

  const claim = (step: ClaimStep): StepResult => {
    const policy = policies.get(step.policy);
    if (!policy) throw new Error(`No policy was created by step ${step.policy}`);
    return policy.claim(step.incident.damages);
  };

  return steps.map((step, index) => (step.op === 'quote' ? quote(step, index) : claim(step)));
}
