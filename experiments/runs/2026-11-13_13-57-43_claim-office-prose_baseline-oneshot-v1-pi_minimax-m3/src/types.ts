/**
 * Domain types for the MHPCO (Most Honorable Privileged Claims Office)
 * policy management kata.
 */

/** A customer of the MHPCO. */
export interface Customer {
  /** Number of years the customer has been doing business with the MHPCO. */
  yearsWithMHPCO: number;
}

/** An item that can be insured. */
export interface Item {
  /** sword | amulet | staff | potion | rune | moonstone */
  type: string;
  /** Material the item is made of, e.g. "steel", "silver", "dragonbone". */
  material?: string;
  /** Enchantment level of the item. */
  enchantment?: number;
  /** Whether the item is cursed. */
  cursed?: boolean;
}

/** A single damage entry of an incident. */
export interface Damage {
  /** Type of the damaged item. */
  itemType: string;
  /** Damage amount in G. */
  amount: number;
}

/** A damage incident (one damage event) reported by a customer. */
export interface Incident {
  cause: string;
  damages: Damage[];
}

/** Quote a premium for a list of items. */
export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

/** Process a damage claim against an existing policy. */
export interface ClaimStep {
  op: 'claim';
  /** Zero-based index of the quote step that created the policy. */
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

/** A whole scenario: one customer and a sequence of operations. */
export interface Scenario {
  customer: Customer;
  steps: Step[];
}

export interface QuoteResult {
  premium: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type StepResult = QuoteResult | ClaimResult;

export interface ScenarioResult {
  results: StepResult[];
}
