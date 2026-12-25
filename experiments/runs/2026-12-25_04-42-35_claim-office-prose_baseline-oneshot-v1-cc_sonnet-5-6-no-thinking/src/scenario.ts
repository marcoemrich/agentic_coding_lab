import { Item } from "./catalog";
import { ClaimResult, Damage, Policy, createPolicy, settleClaim } from "./policy";
import { quotePremium } from "./premium";

export type Step =
  | { op: "quote"; items: Item[] }
  | { op: "claim"; policy: number; incident: { cause: string; damages: Damage[] } };

export interface Scenario {
  customer: { yearsWithMHPCO: number };
  steps: Step[];
}

export type StepResult = { premium: number } | ClaimResult;

export function runScenario({ customer, steps }: Scenario): { results: StepResult[] } {
  // Keyed by the index of the quote step that created the policy.
  const policies = new Map<number, Policy>();
  const results = steps.map((step, index): StepResult => {
    if (step.op === "quote") {
      const history = { ...customer, previousContracts: policies.size };
      const premium = quotePremium(step.items, history);
      policies.set(index, createPolicy(step.items));
      return { premium };
    }
    if (step.op === "claim") {
      const policy = policies.get(step.policy);
      if (!policy) {
        throw new Error(`Step ${index}: no policy was created by step ${step.policy}`);
      }
      return settleClaim(policy, step.incident.damages);
    }
    throw new Error(`Step ${index}: unknown operation`);
  });
  return { results };
}
