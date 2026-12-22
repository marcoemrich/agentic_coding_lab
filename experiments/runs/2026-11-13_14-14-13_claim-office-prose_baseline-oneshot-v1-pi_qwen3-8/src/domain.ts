/**
 * Domain model for the Most Honorable Privileged Claims Office (MHPCO).
 */

export interface Item {
  /** sword | amulet | staff | potion | rune | moonstone */
  type: string;
  material?: string;
  enchantment?: number;
  cursed?: boolean;
}

export interface Customer {
  yearsWithMHPCO: number;
}

export interface QuoteStep {
  op: 'quote';
  items: Item[];
}

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Incident {
  cause: string;
  damages: Damage[];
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

/** A policy issued by a quote step. */
export interface Policy {
  items: Item[];
  /** Sum of the insurance values of all insured items. */
  insuranceSum: number;
}

/* ------------------------------------------------------------------ */
/* MHPCO price list                                                    */
/* ------------------------------------------------------------------ */

export const PRICE_LIST: Record<string, { value: number; basePremium: number }> = {
  sword: { value: 1000, basePremium: 100 },
  amulet: { value: 600, basePremium: 60 },
  staff: { value: 800, basePremium: 80 },
  potion: { value: 400, basePremium: 40 },
};

export const COMPONENT_TYPES = new Set(['rune', 'moonstone']);
export const COMPONENT_VALUE = 250;
export const COMPONENT_BASE_PREMIUM = 25;
/** A building block of 3 alike components is offered at this base premium. */
export const COMPONENT_TRIO_BASE_PREMIUM = 60;

/* ------------------------------------------------------------------ */
/* Modifiers                                                           */
/* ------------------------------------------------------------------ */

export const CURSED_SURCHARGE = 0.5;
export const HIGH_ENCHANTMENT_LEVEL = 5;
export const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
export const LOYAL_YEARS = 2;
export const LOYALTY_DISCOUNT = 0.2;
export const FIRST_INSURANCE_SURCHARGE = 0.1;
export const SUBSEQUENT_CONTRACT_DISCOUNT = 0.15;
export const PROCESSING_FEE = 5;

/* Claim rules */
export const DEDUCTIBLE = 100;
export const CAP_MULTIPLIER = 2;
export const VERY_HIGH_ENCHANTMENT_LEVEL = 8;
export const VERY_HIGH_ENCHANTMENT_REIMBURSEMENT = 0.5;
export const DRAGON_MATERIAL = 'dragon';
