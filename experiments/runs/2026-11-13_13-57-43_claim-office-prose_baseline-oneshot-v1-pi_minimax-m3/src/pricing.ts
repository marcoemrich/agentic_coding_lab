/**
 * The MHPCO price list and the premium calculation.
 *
 * All monetary amounts are in G (gold pieces).
 *
 * Rules implemented here (see prompt.md):
 *
 *  - Price list:
 *      sword   : insured for 1000 G, base premium 100 G
 *      amulet  : insured for  600 G, base premium  60 G
 *      staff   : insured for  800 G, base premium  80 G
 *      potion  : insured for  400 G, base premium  40 G
 *      component (rune, moonstone): insured for 250 G, base premium 25 G
 *  - A building block of 3 alike components gets a special base premium of
 *    60 G instead of 3 * 25 G (i.e. 20 G per component inside a full block).
 *  - Risk surcharges (per item, relative to the item's base premium):
 *      cursed                     +50 %
 *      enchantment level >= 5     +30 %
 *  - Customer level modifiers (relative to the sum of the item premiums):
 *      loyalty (>= 2 years)      -20 %
 *      initial assessment         +10 %  (a first insurance)
 *      repeat contract            -15 %  (each contract after the first one)
 *  - A flat processing fee of 5 G is added to every premium.
 *  - Everything is rounded to whole G in the MHPCO's favour, i.e. premiums are
 *    rounded up (Math.ceil).
 *
 * Interpretation of the customer level rules:
 *
 *  - "A first insurance" is the customer's very first contract with the MHPCO:
 *    it is the first contract of a customer that has no business history with
 *    us yet (yearsWithMHPCO === 0). An established customer never pays an
 *    initial assessment.
 *  - "Each contract after their first" refers to the contracts the customer
 *    concludes after the first one of the scenario: every further contract
 *    gets the 15 % discount.
 *  - The percentages of one scope are added up and applied to the base amount
 *    of that scope (e.g. a cursed and highly enchanted item is charged
 *    100 % + 50 % + 30 % of its base premium).
 */

import type { Customer, Item } from './types.js';

/** Entry of the MHPCO price list for a "main" item. */
export interface PriceListEntry {
  /** Insured value in G. */
  value: number;
  /** Base premium in G. */
  base: number;
}

export const PRICE_LIST: Readonly<Record<string, PriceListEntry>> = {
  sword: { value: 1000, base: 100 },
  amulet: { value: 600, base: 60 },
  staff: { value: 800, base: 80 },
  potion: { value: 400, base: 40 },
};

/** Components (runes, moonstones, ...) are all priced alike. */
export const COMPONENT_TYPES: readonly string[] = ['rune', 'moonstone'];

/** Price of a single component. */
export const COMPONENT: PriceListEntry = { value: 250, base: 25 };

/** A building block consists of 3 alike components. */
export const BLOCK_SIZE = 3;
/** Special base premium of a building block of 3 alike components. */
export const BLOCK_BASE_PREMIUM = 60;

/** Surcharge for cursed items. */
export const CURSED_SURCHARGE = 0.5;
/** Surcharge for highly enchanted items (enchantment >= 5). */
export const ENCHANTED_SURCHARGE = 0.3;
/** Enchantment level from which on an item counts as "highly enchanted". */
export const HIGHLY_ENCHANTED_LEVEL = 5;

/** Loyalty discount for customers with at least 2 years of business. */
export const LOYALTY_DISCOUNT = 0.2;
/** Minimum number of years of business for the loyalty discount. */
export const LOYALTY_YEARS = 2;
/** Initial assessment surcharge for a first insurance. */
export const INITIAL_ASSESSMENT_SURCHARGE = 0.1;
/** Discount for every contract after the first one. */
export const REPEAT_CONTRACT_DISCOUNT = 0.15;

/** Flat processing fee added to every premium. */
export const PROCESSING_FEE = 5;

/** True for component types (runes, moonstones, ...). */
export function isComponent(type: string): boolean {
  return COMPONENT_TYPES.includes(type);
}

/** Insured value of a single item in G. */
export function insuredValue(item: Item): number {
  const entry = PRICE_LIST[item.type];
  return entry ? entry.value : COMPONENT.value;
}

/**
 * Base premium of a single item. Components that are part of a full building
 * block of 3 alike components get the special block price (60 G / 3 = 20 G
 * each), every other component is priced individually (25 G).
 */
export function basePremiumForItems(items: Item[]): number {
  return basePremiumsForItems(items).reduce((sum, base) => sum + base, 0);
}

/**
 * Risk surcharge factor of a single item: 1 + 50 % (cursed) + 30 %
 * (highly enchanted).
 */
export function riskFactor(item: Item): number {
  let factor = 1;
  if (item.cursed === true) {
    factor += CURSED_SURCHARGE;
  }
  if ((item.enchantment ?? 0) >= HIGHLY_ENCHANTED_LEVEL) {
    factor += ENCHANTED_SURCHARGE;
  }
  return factor;
}

/**
 * True if this quote is the customer's first insurance: it is their very first
 * contract with the MHPCO and they have no business history with us.
 */
export function isFirstInsurance(customer: Customer, contractNumber: number): boolean {
  return contractNumber === 1 && customer.yearsWithMHPCO === 0;
}

/**
 * Customer level factor combining loyalty discount, initial assessment
 * surcharge and the discount for contracts after the first one.
 */
export function customerFactor(customer: Customer, contractNumber: number): number {
  let factor = 1;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS) {
    factor -= LOYALTY_DISCOUNT;
  }
  if (isFirstInsurance(customer, contractNumber)) {
    factor += INITIAL_ASSESSMENT_SURCHARGE;
  }
  if (contractNumber > 1) {
    factor -= REPEAT_CONTRACT_DISCOUNT;
  }
  return Math.max(0, factor);
}

/** Grid used to remove floating point noise before rounding money. */
export const MONEY_PRECISION = 1_000_000;

/**
 * Rounds an amount to whole G in the MHPCO's favour: premiums are rounded up.
 * The value is first nudged onto a sane decimal grid so that floating point
 * noise (e.g. 100 * 1.1 = 110.00000000000001) cannot push it over an edge.
 */
export function ceilMoney(value: number): number {
  return Math.ceil(Math.round(value * MONEY_PRECISION) / MONEY_PRECISION);
}

/** Result of a premium quotation. */
export interface Quote {
  /** Total premium in G (including the processing fee). */
  premium: number;
  /** Sum insured of all items in G. */
  insuranceSum: number;
}

/**
 * Computes the premium for a list of items.
 *
 * @param items       the items to insure
 * @param customer    the customer asking for the quote
 * @param contractNumber 1-based number of this contract for the customer
 */
export function quote(items: Item[], customer: Customer, contractNumber: number): Quote {
  const bases = basePremiumsForItems(items);

  let subtotal = 0;
  items.forEach((item, index) => {
    subtotal += bases[index] * riskFactor(item);
  });

  const factor = customerFactor(customer, contractNumber);
  const premium = ceilMoney(subtotal * factor) + PROCESSING_FEE;

  let insuranceSum = 0;
  for (const item of items) {
    insuranceSum += insuredValue(item);
  }

  return { premium, insuranceSum };
}

/**
 * Base premium attributable to each single item. Components inside a full
 * building block share the block's special premium (60 G / 3 = 20 G each),
 * every other component is priced individually (25 G).
 */
export function basePremiumsForItems(items: Item[]): number[] {
  const bases = new Array<number>(items.length).fill(0);

  // Main items.
  items.forEach((item, index) => {
    if (!isComponent(item.type)) {
      const entry = PRICE_LIST[item.type];
      bases[index] = entry ? entry.base : COMPONENT.base;
    }
  });

  // Components: alike components of the same type form building blocks.
  const positionsByType = new Map<string, number[]>();
  items.forEach((item, index) => {
    if (isComponent(item.type)) {
      const positions = positionsByType.get(item.type) ?? [];
      positions.push(index);
      positionsByType.set(item.type, positions);
    }
  });
  for (const positions of positionsByType.values()) {
    const inBlocks = Math.floor(positions.length / BLOCK_SIZE) * BLOCK_SIZE;
    positions.forEach((position, order) => {
      bases[position] = order < inBlocks ? BLOCK_BASE_PREMIUM / BLOCK_SIZE : COMPONENT.base;
    });
  }

  return bases;
}
