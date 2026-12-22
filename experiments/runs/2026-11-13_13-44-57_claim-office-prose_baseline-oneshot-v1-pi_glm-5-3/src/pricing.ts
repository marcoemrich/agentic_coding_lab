import type { Customer, QuoteItem } from './types.js';

/** Price list of the Most Honorable Privileged Claims Office (in G). */
const INSURANCE_VALUES: Record<string, number> = {
  sword: 1000,
  amulet: 600,
  staff: 800,
  potion: 400,
  rune: 250,
  moonstone: 250,
};

const BASE_PREMIUMS: Record<string, number> = {
  sword: 100,
  amulet: 60,
  staff: 80,
  potion: 40,
  rune: 25,
  moonstone: 25,
};

const COMPONENT_TYPES = new Set(['rune', 'moonstone']);

/** Base premium for a block of 3 alike components. */
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_PREMIUM = 60;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const LOYALTY_DISCOUNT = 0.2;
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const REPEAT_CONTRACT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

/** Round upward in the office's favor. */
const ROUNDING_EPSILON = 1e-9;

export function roundUpInFavor(amount: number): number {
  return Math.ceil(amount - ROUNDING_EPSILON);
}

export function insuranceValueOf(item: QuoteItem): number {
  return INSURANCE_VALUES[item.type] ?? 0;
}

/** Total insurance sum of the quoted items, in G. */
export function insuranceSum(items: QuoteItem[]): number {
  return items.reduce((sum, item) => sum + insuranceValueOf(item), 0);
}

/**
 * Base premium for the items, applying the component building-block rule:
 * every group of 3 alike components is charged 60 G instead of 3 * 25 G.
 */
export function basePremium(items: QuoteItem[]): number {
  let premium = 0;
  const componentCounts = new Map<string, number>();

  for (const item of items) {
    if (COMPONENT_TYPES.has(item.type)) {
      componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
    } else {
      premium += BASE_PREMIUMS[item.type] ?? 0;
    }
  }

  for (const [type, count] of componentCounts) {
    const blocks = Math.floor(count / COMPONENT_BLOCK_SIZE);
    const singles = count % COMPONENT_BLOCK_SIZE;
    const unit = BASE_PREMIUMS[type] ?? 0;
    premium += blocks * COMPONENT_BLOCK_PREMIUM + singles * unit;
  }

  return premium;
}

export interface QuoteContext {
  customer: Customer;
  /** number of contracts the customer has signed before this quote */
  contractsSoFar: number;
}

/**
 * Premium for a list of items, in whole G rounded in the office's favor.
 *
 * Surcharges and discounts are applied multiplicatively to the base
 * premium; the 5 G processing fee is added last.
 */
export function quotePremium(items: QuoteItem[], ctx: QuoteContext): number {
  let premium = basePremium(items);

  for (const item of items) {
    if (item.cursed) {
      premium += BASE_PREMIUMS[item.type] * CURSED_SURCHARGE;
    }
    if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
      premium += BASE_PREMIUMS[item.type] * HIGH_ENCHANTMENT_SURCHARGE;
    }
  }

  if (ctx.customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    premium *= 1 - LOYALTY_DISCOUNT;
  }
  if (ctx.contractsSoFar === 0) {
    premium *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    premium *= 1 - REPEAT_CONTRACT_DISCOUNT;
  }

  return roundUpInFavor(premium + PROCESSING_FEE);
}
