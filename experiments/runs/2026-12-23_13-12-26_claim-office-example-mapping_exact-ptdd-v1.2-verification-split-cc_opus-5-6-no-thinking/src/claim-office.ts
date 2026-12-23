import { type Damage, type Policy, type Settlement, openPolicy, settleClaim } from "./claim.js";
import type { Item } from "./item.js";
import { type Customer, premiumFor } from "./premium.js";

export type QuoteStep = { op: "quote"; items: Item[] };

export type ClaimStep = {
  op: "claim";
  policy: number;
  incident: { cause: string; damages: Damage[] };
};

export type Scenario = {
  customer: Customer;
  steps: (QuoteStep | ClaimStep)[];
};

export type QuoteResult = { premium: number };

type PoliciesByStep = Map<number, Policy>;

function claim(step: ClaimStep, policies: PoliciesByStep): Settlement {
  const policy = policies.get(step.policy);
  if (policy === undefined) throw new Error(`no policy at step ${step.policy}`);
  return settleClaim(policy, step.incident.damages);
}

export function processScenario(scenario: Scenario): { results: (QuoteResult | Settlement)[] } {
  const policies: PoliciesByStep = new Map();

  function quote(step: QuoteStep, stepIndex: number): QuoteResult {
    const premium = premiumFor(step.items, scenario.customer, policies.size);
    policies.set(stepIndex, openPolicy(step.items));
    return { premium };
  }

  return {
    results: scenario.steps.map((step, stepIndex) =>
      step.op === "claim" ? claim(step, policies) : quote(step, stepIndex),
    ),
  };
}
