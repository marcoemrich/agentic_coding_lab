import type { Customer, Item } from './types.js';

/** Insurance value and base premium per main item type. */
export const PRICE_LIST: Record<string, { insuranceValue: number; basePremium: number }> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};

/** Components (runes, moonstones, ...) are all priced alike. */
export const COMPONENT_VALUE = 250;
export const COMPONENT_BASE_PREMIUM = 25;
/** A building block of 3 alike components is offered at a special premium. */
export const COMPONENT_TRIO_PREMIUM = 60;

export const DEDUCTIBLE = 100;
export const PROCESSING_FEE = 5;

/** Number of alike components forming a building block. */
export const COMPONENT_BLOCK_SIZE = 3;

/** Modifier rates. */
export const CURSED_SURCHARGE_RATE = 0.5;
export const HIGH_ENCHANTMENT_SURCHARGE_RATE = 0.3;
export const LOYALTY_DISCOUNT_RATE = 0.2;
export const LOYALTY_MIN_YEARS = 2;
export const FIRST_INSURANCE_SURCHARGE_RATE = 0.1;
export const REPEAT_CONTRACT_DISCOUNT_RATE = 0.15;

export const HIGH_ENCHANTMENT_LEVEL = 5;
export const VERY_HIGH_ENCHANTMENT_LEVEL = 8;

/**
 * Base premium for a list of items, applying the special building-block
 * price for every 3 alike components.
 */
export function basePremiumFor(items: Item[]): number {
  const componentCounts = new Map<string, number>();
  let base = 0;
  for (const item of items) {
    const entry = PRICE_LIST[item.type];
    if (entry) {
      base += entry.basePremium;
    } else {
      componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
    }
  }
  for (const count of componentCounts.values()) {
    base +=
      Math.floor(count / COMPONENT_BLOCK_SIZE) * COMPONENT_TRIO_PREMIUM +
      (count % COMPONENT_BLOCK_SIZE) * COMPONENT_BASE_PREMIUM;
  }
  return base;
}

/** Total insurance sum for a list of items. */
export function insuranceSumFor(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    const entry = PRICE_LIST[item.type];
    sum += entry ? entry.insuranceValue : COMPONENT_VALUE;
  }
  return sum;
}

/** Surcharge rate for a single item (cursed: +50 %, enchantment >= 5: +30 %). */
function riskRateFor(item: Item): number {
  let rate = 0;
  if (item.cursed === true) rate += CURSED_SURCHARGE_RATE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) rate += HIGH_ENCHANTMENT_SURCHARGE_RATE;
  return rate;
}

/** Extra premium caused by risky (cursed / highly enchanted) items. */
export function riskSurchargeFor(items: Item[]): number {
  let surcharge = 0;
  for (const item of items) {
    const entry = PRICE_LIST[item.type];
    const itemBase = entry ? entry.basePremium : COMPONENT_BASE_PREMIUM;
    surcharge += itemBase * riskRateFor(item);
  }
  return surcharge;
}

export interface QuoteComputation {
  premium: number;
  insuranceSum: number;
}

/**
 * Computes the premium for a quote.
 *
 * Surcharges are applied on the (risk-adjusted) base, discounts on the
 * resulting amount; every amount is rounded to whole G in the MHPCO's
 * favor (surcharges up, discounts down).
 */
export function computeQuote(customer: Customer, items: Item[], priorContracts: number): QuoteComputation {
  const base = basePremiumFor(items);
  const riskSurcharge = riskSurchargeFor(items);

  let amount = base + Math.ceil(riskSurcharge);

  if (customer.yearsWithMHPCO >= LOYALTY_MIN_YEARS) {
    amount -= Math.floor(amount * LOYALTY_DISCOUNT_RATE);
  }
  if (priorContracts === 0) {
    amount += Math.ceil(amount * FIRST_INSURANCE_SURCHARGE_RATE);
  } else {
    amount -= Math.floor(amount * REPEAT_CONTRACT_DISCOUNT_RATE);
  }

  return {
    premium: amount + PROCESSING_FEE,
    insuranceSum: insuranceSumFor(items),
  };
}
