/**
 * Scenario runner: processes a JSON scenario (customer + steps) and
 * produces the results array described by the MHPCO CLI schema.
 */

import { Customer, Item, Damage, Policy, quotePremium } from "./claim-office.js";

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: {
    cause: string;
    damages: Damage[];
  };
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export type StepResult = { premium: number } | { payout: number; remainingCap: number };

export function runScenario(scenario: Scenario): { results: StepResult[] } {
  const results: StepResult[] = [];
  const policies = new Map<number, Policy>();
  let quoteCount = 0;

  scenario.steps.forEach((step, index) => {
    if (step.op === "quote") {
      const premium = quotePremium(scenario.customer, step.items, quoteCount === 0);
      policies.set(index, new Policy(step.items));
      quoteCount += 1;
      results.push({ premium });
    } else {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`Claim refers to step ${step.policy}, which is not a quote step`);
      }
      results.push(policy.claim(step.incident.damages));
    }
  });

  return { results };
}
