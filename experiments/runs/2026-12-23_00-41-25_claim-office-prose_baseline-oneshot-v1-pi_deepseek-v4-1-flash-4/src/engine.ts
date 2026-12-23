import { processClaim } from './claims.js';
import { buildInsuredItems, computePremium } from './pricing.js';
import { createPolicy } from './policies.js';
import { ClaimStep, Output, Policy, QuoteStep, Result, Scenario, Step } from './types.js';

interface RunContext {
  yearsWithMHPCO: number;
  policies: Map<number, Policy>;
  quoteCount: number;
}

const handleQuote = (step: QuoteStep, stepIndex: number, context: RunContext): Result => {
  const items = buildInsuredItems(step.items);
  context.policies.set(stepIndex, createPolicy(items));
  const premium = computePremium(items, context.yearsWithMHPCO, context.quoteCount);
  context.quoteCount += 1;
  return { premium };
};

const handleClaim = (step: ClaimStep, context: RunContext): Result => {
  const policy = context.policies.get(step.policy);
  if (!policy) throw new Error(`Unknown policy index: ${step.policy}`);
  return processClaim(policy, step.incident.damages);
};

const processStep = (step: Step, stepIndex: number, context: RunContext): Result =>
  step.op === 'quote' ? handleQuote(step, stepIndex, context) : handleClaim(step, context);

export const runScenario = (scenario: Scenario): Output => {
  const context: RunContext = {
    yearsWithMHPCO: scenario.customer.yearsWithMHPCO,
    policies: new Map<number, Policy>(),
    quoteCount: 0,
  };
  const results = scenario.steps.map((step, index) => processStep(step, index, context));
  return { results };
};
