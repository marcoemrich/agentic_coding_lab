/**
 * Input and output shapes of the MHPCO claim office, following the
 * normative JSON schema of the kata.
 */

/** An item offered for insurance (quote step). */
export interface ItemInput {
  /** sword | amulet | staff | potion | rune | moonstone */
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

/** The single customer of a scenario. */
export interface Customer {
  yearsWithMHPCO: number;
}

/** One damaged position of a claim. */
export interface DamageInput {
  itemType: string;
  amount: number;
}

/** A damage event (one claim step). */
export interface Incident {
  cause: string;
  damages: DamageInput[];
}

export interface QuoteStep {
  op: "quote";
  items: ItemInput[];
}

export interface ClaimStep {
  op: "claim";
  /** Zero-based index of the quote step that created the policy. */
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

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

export interface ScenarioOutput {
  results: StepResult[];
}