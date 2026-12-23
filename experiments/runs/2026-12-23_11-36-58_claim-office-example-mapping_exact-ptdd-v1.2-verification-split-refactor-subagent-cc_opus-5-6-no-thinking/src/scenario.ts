import { settleClaim, type Settlement } from "./claim.js";
import type { Customer } from "./customer.js";
import type { Damage } from "./damage.js";
import type { Item } from "./item.js";
import { issuePolicy, type Policy } from "./policy.js";
import { quotePremium } from "./premium.js";

export type { Damage } from "./damage.js";
export type { Item } from "./item.js";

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

export interface QuoteResult {
  premium: number;
}

export type StepResult = QuoteResult | Settlement;

type PoliciesByStep = Map<number, Policy>;

function processQuote(policies: PoliciesByStep, stepIndex: number, items: Item[], customer: Customer): QuoteResult {
  const previousContracts = policies.size;
  policies.set(stepIndex, issuePolicy(items));
  return { premium: quotePremium(items, customer, previousContracts) };
}

function requirePolicy(policies: PoliciesByStep, policyStep: number): Policy {
  const policy = policies.get(policyStep);
  if (policy === undefined) {
    throw new Error(`Unknown policy: ${policyStep}`);
  }
  return policy;
}

function processClaim(policies: PoliciesByStep, { policy: policyStep, incident }: ClaimStep): Settlement {
  const policy = requirePolicy(policies, policyStep);
  const settlement = settleClaim(policy, incident.damages);
  policies.set(policyStep, { ...policy, remainingCap: settlement.remainingCap });
  return settlement;
}

export function processScenario({ customer, steps }: Scenario): StepResult[] {
  const policies: PoliciesByStep = new Map();
  return steps.map((step, index) =>
    step.op === "claim" ? processClaim(policies, step) : processQuote(policies, index, step.items, customer),
  );
}
