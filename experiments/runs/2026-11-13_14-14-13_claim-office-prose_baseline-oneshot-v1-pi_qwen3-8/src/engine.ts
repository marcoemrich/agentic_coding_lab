import {
  ClaimStep,
  COMPONENT_VALUE,
  Item,
  Policy,
  PRICE_LIST,
  QuoteResult,
  QuoteStep,
  Scenario,
  ScenarioOutput,
  StepResult,
} from './domain.js';
import { isComponent, quotePremium } from './quote.js';
import { processClaim } from './claim.js';

/** Insurance value of a single item. */
export function insuranceValue(item: Item): number {
  if (isComponent(item)) return COMPONENT_VALUE;
  const entry = PRICE_LIST[item.type];
  if (!entry) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return entry.value;
}

/** Sum of insurance values for a list of items. */
export function insuranceSumFor(items: Item[]): number {
  return items.reduce((sum, item) => sum + insuranceValue(item), 0);
}

/**
 * Run a full scenario: process the steps sequentially. Quote steps
 * create policies (indexed by their zero-based step index) that later
 * claim steps may refer to.
 */
export function runScenario(scenario: Scenario): ScenarioOutput {
  const results: StepResult[] = [];
  const policies = new Map<number, Policy>();
  const paidOut = new Map<number, number>();
  let contractCount = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === 'quote') {
      const quoteStep = step as QuoteStep;
      contractCount += 1;
      const premium = quotePremium(scenario.customer, quoteStep.items, contractCount);
      policies.set(index, {
        items: quoteStep.items,
        insuranceSum: insuranceSumFor(quoteStep.items),
      });
      paidOut.set(index, 0);
      results.push({ premium } satisfies QuoteResult);
    } else {
      const claimStep = step as ClaimStep;
      const policy = policies.get(claimStep.policy);
      if (!policy) {
        throw new Error(`No policy at step index ${claimStep.policy}`);
      }
      const result = processClaim(policy, claimStep.incident, paidOut.get(claimStep.policy) ?? 0);
      paidOut.set(claimStep.policy, (paidOut.get(claimStep.policy) ?? 0) + result.payout);
      results.push(result);
    }
  });

  return { results };
}
