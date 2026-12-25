import { Item } from "./catalog";
import { ClaimResult, Damage, Policy, createPolicy, processClaim } from "./claim";
import { Customer, quotePremium } from "./quote";

export interface QuoteStep {
  op: "quote";
  items: Item[];
}

export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
}

export interface Scenario {
  customer: Customer;
  steps: (QuoteStep | ClaimStep)[];
}

export type StepResult = { premium: number } | ClaimResult;

export function runScenario({ customer, steps }: Scenario): { results: StepResult[] } {
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index): StepResult => {
    if (step.op === "quote") {
      const premium = quotePremium(step.items, customer, policies.size);
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    if (step.op !== "claim") {
      throw new Error(`Step ${index}: unknown operation`);
    }
    const policy = policies.get(step.policy);
    if (!policy) {
      throw new Error(`Step ${index}: no policy was created by step ${step.policy}`);
    }
    return processClaim(policy, step.incident.damages);
  });
  return { results };
}
