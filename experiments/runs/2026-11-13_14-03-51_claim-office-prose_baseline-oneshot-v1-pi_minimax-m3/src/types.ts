/** Core data types of the MHPCO claim office kata. */

/** A main item type insured by the MHPCO. */
export type MainItemType = "sword" | "amulet" | "staff" | "potion";

/** A component type (runes, moonstones, ...). */
export type ComponentType = "rune" | "moonstone";

/** Any item type the MHPCO knows. */
export type ItemType = MainItemType | ComponentType;

/** An item as listed in a quote. */
export interface Item {
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

/** The customer a scenario belongs to. */
export interface Customer {
  yearsWithMHPCO: number;
}

/** A single reported damage. */
export interface Damage {
  itemType: string;
  amount: number;
}

/** A damage incident reported by the customer. */
export interface Incident {
  cause?: string;
  damages: Damage[];
}

/** A quote step: insure a list of items. */
export interface QuoteStep {
  op: "quote";
  items: Item[];
}

/** A claim step: report damage against an existing policy. */
export interface ClaimStep {
  op: "claim";
  policy: number;
  incident: Incident;
}

export type Step = QuoteStep | ClaimStep;

/** A whole scenario as read from stdin. */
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

/** The whole scenario output written to stdout. */
export interface ScenarioOutput {
  results: Result[];
}

/** An insurance policy created by a quote step. */
export interface Policy {
  items: Item[];
  /** Sum of the insurance values of all insured items. */
  insuranceSum: number;
  /** Payout cap left on the policy. */
  remainingCap: number;
}
