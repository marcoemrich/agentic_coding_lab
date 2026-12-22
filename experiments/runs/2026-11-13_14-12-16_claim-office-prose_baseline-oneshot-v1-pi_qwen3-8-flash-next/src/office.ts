import { quotePremium, insuredValueOf } from './pricing.js';
import { processClaim, CAP_FACTOR } from './claims.js';

/** The single customer for a whole scenario. */
export interface Customer {
  yearsWithMHPCO: number;
}

/** One item in a quote (also retained on the policy for claim adjudication). */
export interface InsuredItem {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

/** A single damaged item reported in an incident. */
export interface DamageEntry {
  itemType: string;
  amount: number;
}

/** One damage event filed by a customer. */
export interface Incident {
  cause: string;
  damages: DamageEntry[];
}

export interface QuoteStep {
  op: 'quote';
  items: InsuredItem[];
}

export interface ClaimStep {
  op: 'claim';
  /** Zero-based step index of the quote that created the policy. */
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

/** A policy created by a quote step. */
export interface Policy {
  /** Total insured value of all items on the policy, in G. */
  insuredSum: number;
  /** The items as quoted (material/enchantment matter for claims). */
  items: InsuredItem[];
  /** Payout still available under the policy cap, in G. */
  remainingCap: number;
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type Result = QuoteResult | ClaimResult;

export interface ScenarioOutput {
  results: Result[];
}

/** Creates a policy for a freshly quoted list of items. */
export function createPolicy(items: InsuredItem[]): Policy {
  const insuredSum = items.reduce((sum, item) => sum + insuredValueOf(item), 0);
  return { insuredSum, items, remainingCap: CAP_FACTOR * insuredSum };
}

/**
 * Processes a whole scenario: quotes create policies (and count the
 * customer's contracts), claims are paid against the referenced policy.
 * Results come back in the same order as the input steps.
 */
export function runScenario(scenario: Scenario): ScenarioOutput {
  const results: Result[] = [];
  const policies = new Map<number, Policy>();
  let contracts = 0;

  for (let stepIndex = 0; stepIndex < scenario.steps.length; stepIndex++) {
    const step = scenario.steps[stepIndex];
    if (step.op === 'quote') {
      const premium = quotePremium(step.items, scenario.customer.yearsWithMHPCO, contracts);
      policies.set(stepIndex, createPolicy(step.items));
      contracts += 1;
      results.push({ premium });
    } else if (step.op === 'claim') {
      const policy = policies.get(step.policy);
      if (policy === undefined) {
        throw new Error(`Claim references unknown policy ${step.policy}`);
      }
      results.push(processClaim(policy, step.incident));
    } else {
      throw new Error(`Unknown operation: ${JSON.stringify(step)}`);
    }
  }
  return { results };
}
