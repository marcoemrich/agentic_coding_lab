import { ClaimStep, Policy, Scenario, StepResult } from './types.js';
import { buildPolicy } from './pricing.js';
import { quotePremium } from './premium.js';
import { processClaim } from './claims.js';

export class UnknownPolicyError extends Error {}

function resolvePolicy(
  policyIndex: number,
  byStepIndex: Map<number, Policy>,
  byCreation: Policy[],
): Policy {
  const byStep = byStepIndex.get(policyIndex);
  if (byStep !== undefined) {
    return byStep;
  }
  const byOrder = byCreation[policyIndex];
  if (byOrder === undefined) {
    throw new UnknownPolicyError(`no policy for index ${policyIndex}`);
  }
  return byOrder;
}

function isClaimStep(step: { op: string }): step is ClaimStep {
  return step.op === 'claim';
}

export function runScenario(scenario: Scenario): StepResult[] {
  const results: StepResult[] = [];
  const byStepIndex = new Map<number, Policy>();
  const byCreation: Policy[] = [];
  let contracts = 0;

  scenario.steps.forEach((step, index) => {
    if (isClaimStep(step)) {
      const policy = resolvePolicy(step.policy, byStepIndex, byCreation);
      results.push(processClaim(policy, step.incident));
      return;
    }
    const premium = quotePremium(step.items, scenario.customer, contracts);
    contracts += 1;
    const policy = buildPolicy(step.items);
    byStepIndex.set(index, policy);
    byCreation.push(policy);
    results.push({ premium });
  });

  return results;
}
