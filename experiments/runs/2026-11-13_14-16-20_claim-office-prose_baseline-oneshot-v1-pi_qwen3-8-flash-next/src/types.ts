/**
 * MHPCO policy management — shared types.
 */

/** A single item submitted for insurance. */
export interface ItemSpec {
  /** sword | amulet | staff | potion | rune | moonstone */
  type: string;
  /** e.g. "steel", "silver", "dragon" */
  material?: string;
  /** enchantment level; missing means 0 */
  enchantment?: number;
  /** whether the item is cursed; missing means false */
  cursed?: boolean;
}

/** The single customer for the whole scenario. */
export interface Customer {
  yearsWithMHPCO: number;
}

export interface QuoteStep {
  op: 'quote';
  items: ItemSpec[];
}

export interface DamageEntry {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: DamageEntry[];
}

export interface ClaimStep {
  op: 'claim';
  /** zero-based index of the quote step that created the policy */
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

export interface Scenario {
  customer: Customer;
  steps: Step[];
}

/** Result of a quote step. */
export interface QuoteResult {
  premium: number;
}

/** Result of a claim step. */
export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export type Result = QuoteResult | ClaimResult;
