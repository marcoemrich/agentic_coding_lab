import { ClaimOffice, type Customer, type Quote } from "./claim-office.js";
import type { Item } from "./items.js";
import type { Damage, Settlement } from "./policy.js";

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

/** A policy is identified by the index of the quote step that created it. */
export function processScenario({ customer, steps }: Scenario): (Quote | Settlement)[] {
  const office = new ClaimOffice(customer);
  return steps.map((step, index) =>
    step.op === "quote" ? office.quote(index, step.items) : office.claim(step.policy, step.incident.damages),
  );
}
