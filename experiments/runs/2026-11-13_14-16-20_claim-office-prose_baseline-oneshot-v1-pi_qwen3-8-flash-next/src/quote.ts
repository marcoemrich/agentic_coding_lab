/**
 * MHPCO premium quoting.
 *
 * Rules (from the MHPCO price list):
 *
 *  - Main items: sword 1000 G insured / 100 G base premium, amulet 600 / 60,
 *    staff 800 / 80, potion 400 / 40.
 *  - Components (runes, moonstones): 250 G insured / 25 G base premium each.
 *    A building block of 3 alike components is offered at a special base
 *    premium of 60 G (instead of 3 x 25).
 *
 * Modifiers:
 *  - Cursed items add a 50 % risk surcharge.
 *  - Highly enchanted items (enchantment level >= 5) add a 30 % risk
 *    surcharge.  The surcharges compound multiplicatively on the base
 *    premium.
 *  - Long-standing customers (>= 2 years of business) receive a 20 %
 *    loyalty discount on the contract.
 *  - A first insurance carries a 10 % initial assessment surcharge.
 *  - Customers receive a 15 % discount on each contract after their first.
 *  - A 5 G processing fee is added to every premium.
 *
 * All amounts are rounded to whole G in the MHPCO's favor (i.e. up), at
 * each amount boundary: per item (after its risk surcharges) and per
 * contract-level adjustment.  All arithmetic is done in integer
 * centi-G (1/100 G), so the rounding is exact and free of floating-point
 * drift.
 */

import type { Customer, ItemSpec } from './types.js';

export interface PriceEntry {
  insuredValue: number;
  basePremium: number;
}

/** The MHPCO price list. */
export const PRICE_LIST: Record<string, PriceEntry> = {
  sword: { insuredValue: 1000, basePremium: 100 },
  amulet: { insuredValue: 600, basePremium: 60 },
  staff: { insuredValue: 800, basePremium: 80 },
  potion: { insuredValue: 400, basePremium: 40 },
  rune: { insuredValue: 250, basePremium: 25 },
  moonstone: { insuredValue: 250, basePremium: 25 },
};

/** Item types that are insured as components. */
export const COMPONENT_TYPES: ReadonlySet<string> = new Set(['rune', 'moonstone']);

/** Special base premium for a building block of 3 alike components. */
export const COMPONENT_BLOCK_PREMIUM = 60;

/** Base premium for a single loose component. */
export const COMPONENT_UNIT_PREMIUM = 25;

/** Size of a component building block. */
export const COMPONENT_BLOCK_SIZE = 3;

/** Customer risk surcharges. */
export const CURSED_SURCHARGE = 0.5;
export const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
export const HIGH_ENCHANTMENT_LEVEL = 5;

/** Contract-level factors. */
export const LOYALTY_DISCOUNT = 0.2;
export const LOYALTY_MIN_YEARS = 2;
export const INITIAL_ASSESSMENT_SURCHARGE = 0.1;
export const SUBSEQUENT_CONTRACT_DISCOUNT = 0.15;

/** Flat processing fee added to every premium. */
export const PROCESSING_FEE = 5;

// Exact integer multipliers (per hundred) for the percentage factors.
const HUNDRED = 100;
const CURSED_FACTOR = 150; // x 1.50
const HIGH_ENCHANTMENT_FACTOR = 130; // x 1.30
const LOYALTY_FACTOR = 80; // x 0.80
const INITIAL_FACTOR = 110; // x 1.10
const SUBSEQUENT_FACTOR = 85; // x 0.85

/** Digits kept when snapping tiny floating-point noise (see toWholeG). */
const FLOAT_NOISE_DIGITS = 9;

/**
 * Round a (positive) amount to whole G in the Office's favor, i.e. up,
 * tolerating tiny floating-point noise (e.g. 110.00000000000001 -> 110).
 * Internal arithmetic prefers the exact integer helpers below.
 */
export function toWholeG(amount: number): number {
  return Math.ceil(Number(amount.toFixed(FLOAT_NOISE_DIGITS)));
}

/** Round a positive rational numerator/denominator up to whole G. */
function roundUpG(numerator: number, denominator: number): number {
  return Math.floor((numerator + denominator - 1) / denominator);
}

export function enchantmentLevel(item: ItemSpec): number {
  return item.enchantment ?? 0;
}

/**
 * Premium for one main (non-component) item, with its per-item risk
 * surcharges applied, rounded to whole G.
 */
export function mainItemPremium(item: ItemSpec): number {
  const entry = PRICE_LIST[item.type];
  if (!entry) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  // Work in centi-G so the percentage factors stay exact integers.
  let centi = entry.basePremium * HUNDRED;
  if (item.cursed) {
    centi = (centi * CURSED_FACTOR) / HUNDRED;
  }
  if (enchantmentLevel(item) >= HIGH_ENCHANTMENT_LEVEL) {
    centi = (centi * HIGH_ENCHANTMENT_FACTOR) / HUNDRED;
  }
  return roundUpG(centi, HUNDRED);
}

/**
 * Premium for a group of alike components, with risk surcharges applied
 * to the group's base premium, rounded to whole G.
 *
 * The base premium consists of building blocks of 3 (60 G each) plus any
 * leftover single components (25 G each).  If any item of the group is
 * cursed or highly enchanted, the whole group carries the surcharge.
 */
export function componentGroupPremium(items: ItemSpec[]): number {
  const n = items.length;
  const blocks = Math.floor(n / COMPONENT_BLOCK_SIZE);
  const loose = n % COMPONENT_BLOCK_SIZE;
  // Work in centi-G so the percentage factors stay exact integers.
  let centi = (blocks * COMPONENT_BLOCK_PREMIUM + loose * COMPONENT_UNIT_PREMIUM) * HUNDRED;
  if (items.some((it) => it.cursed)) {
    centi = (centi * CURSED_FACTOR) / HUNDRED;
  }
  if (items.some((it) => enchantmentLevel(it) >= HIGH_ENCHANTMENT_LEVEL)) {
    centi = (centi * HIGH_ENCHANTMENT_FACTOR) / HUNDRED;
  }
  return roundUpG(centi, HUNDRED);
}

/** Total sum insured for a list of items. */
export function totalInsuredValue(items: ItemSpec[]): number {
  return items.reduce((sum, item) => {
    const entry = PRICE_LIST[item.type];
    if (!entry) {
      throw new Error(`Unknown item type: ${item.type}`);
    }
    return sum + entry.insuredValue;
  }, 0);
}

/**
 * Sum the per-item (main items) and per-group (component blocks) base
 * premiums with their risk surcharges applied, in whole G.
 */
function itemsPremium(items: ItemSpec[]): number {
  const groups = new Map<string, ItemSpec[]>();
  for (const item of items) {
    const group = groups.get(item.type) ?? [];
    group.push(item);
    groups.set(item.type, group);
  }
  let premium = 0;
  for (const [type, group] of groups) {
    if (COMPONENT_TYPES.has(type)) {
      premium += componentGroupPremium(group);
    } else {
      for (const item of group) {
        premium += mainItemPremium(item);
      }
    }
  }
  return premium;
}

/**
 * Quote the premium for a contract insuring the given items.
 *
 * @param customer       the scenario customer
 * @param items          items covered by this contract
 * @param contractNumber zero-based position of this contract among the
 *                       customer's quotes in the scenario (0 = first)
 */
export function quotePremium(
  customer: Customer,
  items: ItemSpec[],
  contractNumber: number,
): number {
  let premium = itemsPremium(items);

  // Contract-level adjustments, in the Office's customary order:
  // loyalty discount first, then the initial/consequent-contract factor.
  if (customer.yearsWithMHPCO >= LOYALTY_MIN_YEARS) {
    premium = roundUpG(premium * LOYALTY_FACTOR, HUNDRED);
  }
  if (contractNumber === 0) {
    premium = roundUpG(premium * INITIAL_FACTOR, HUNDRED);
  } else {
    premium = roundUpG(premium * SUBSEQUENT_FACTOR, HUNDRED);
  }
  return premium + PROCESSING_FEE;
}
