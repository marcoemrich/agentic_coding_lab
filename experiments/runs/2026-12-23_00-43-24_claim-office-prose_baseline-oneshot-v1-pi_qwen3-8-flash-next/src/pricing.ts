/**
 * Premium quoting according to the MHPCO price list.
 *
 * Every intermediate amount is rounded to whole G in the MHPCO's favour,
 * i.e. upwards for charges.
 */
import type { Customer, ItemInput } from "./types";

export interface CatalogEntry {
  /** Insurance value in G. */
  insurance: number;
  /** Base premium in G. */
  basePremium: number;
  /** Components are priced per block of three alike items. */
  isComponent: boolean;
}

const COMPONENT_INSURANCE = 250;
const COMPONENT_SINGLE_PREMIUM = 25;

/** The MHPCO price list. */
export const CATALOG: Readonly<Record<string, CatalogEntry>> = {
  sword: { insurance: 1000, basePremium: 100, isComponent: false },
  amulet: { insurance: 600, basePremium: 60, isComponent: false },
  staff: { insurance: 800, basePremium: 80, isComponent: false },
  potion: { insurance: 400, basePremium: 40, isComponent: false },
  rune: {
    insurance: COMPONENT_INSURANCE,
    basePremium: COMPONENT_SINGLE_PREMIUM,
    isComponent: true,
  },
  moonstone: {
    insurance: COMPONENT_INSURANCE,
    basePremium: COMPONENT_SINGLE_PREMIUM,
    isComponent: true,
  },
};

export const COMPONENT_PACK_SIZE = 3;
export const COMPONENT_PACK_PREMIUM = 60;

/** Exact rational modifier, so that rounding stays free of float error. */
export interface Fraction {
  numerator: number;
  denominator: number;
}

export const CURSED_RISK_SURCHARGE: Fraction = { numerator: 3, denominator: 2 };
export const ENCHANTED_RISK_SURCHARGE: Fraction = {
  numerator: 13,
  denominator: 10,
};
export const ENCHANTED_LEVEL = 5;
export const LOYALTY_DISCOUNT: Fraction = { numerator: 4, denominator: 5 };
export const LOYALTY_YEARS = 2;
export const FIRST_CONTRACT_SURCHARGE: Fraction = {
  numerator: 11,
  denominator: 10,
};
export const RENEWAL_DISCOUNT: Fraction = { numerator: 17, denominator: 20 };
export const PROCESSING_FEE = 5;

/** Total insured value of a list of items. */
export function insuranceSum(items: ItemInput[]): number {
  return items.reduce((sum, item) => sum + catalogEntry(item).insurance, 0);
}

/**
 * Sum of base premiums. Components of one kind are priced as blocks of
 * three alike items at the special premium; leftover components are priced
 * as singles.
 */
export function basePremiumOf(items: ItemInput[]): number {
  const componentCounts = new Map<string, number>();
  let premium = 0;
  for (const item of items) {
    const entry = catalogEntry(item);
    if (entry.isComponent) {
      componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
    } else {
      premium += entry.basePremium;
    }
  }
  for (const count of componentCounts.values()) {
    premium += componentPremium(count);
  }
  return premium;
}

/** Base premium for `count` alike components. */
export function componentPremium(count: number): number {
  const packs = Math.floor(count / COMPONENT_PACK_SIZE);
  const singles = count % COMPONENT_PACK_SIZE;
  return packs * COMPONENT_PACK_PREMIUM + singles * COMPONENT_SINGLE_PREMIUM;
}

/**
 * Total premium for a quote. `contractIndex` counts the contracts written
 * by earlier quote steps of the same scenario: the first contract carries
 * the initial assessment surcharge, every contract after the first the
 * renewal discount.
 */
export function quotePremium(
  items: ItemInput[],
  customer: Customer,
  contractIndex: number,
): number {
  let premium = basePremiumOf(items);
  premium = riskSurcharge(premium, items);
  premium = loyaltyDiscount(premium, customer);
  premium = contractModifier(premium, contractIndex);
  return premium + PROCESSING_FEE;
}

function riskSurcharge(premium: number, items: ItemInput[]): number {
  let result = premium;
  if (items.some((item) => Boolean(item.cursed))) {
    result = applyModifier(result, CURSED_RISK_SURCHARGE);
  }
  if (items.some((item) => (item.enchantment ?? 0) >= ENCHANTED_LEVEL)) {
    result = applyModifier(result, ENCHANTED_RISK_SURCHARGE);
  }
  return result;
}

function loyaltyDiscount(premium: number, customer: Customer): number {
  if (customer.yearsWithMHPCO < LOYALTY_YEARS) {
    return premium;
  }
  return applyModifier(premium, LOYALTY_DISCOUNT);
}

function contractModifier(premium: number, contractIndex: number): number {
  const modifier =
    contractIndex === 0 ? FIRST_CONTRACT_SURCHARGE : RENEWAL_DISCOUNT;
  return applyModifier(premium, modifier);
}

/** Apply an exact fraction to the running premium, rounding in MHPCO's favour. */
function applyModifier(premium: number, modifier: Fraction): number {
  return roundInMhpcoFavor((premium * modifier.numerator) / modifier.denominator);
}

/** Round to whole G in the MHPCO's favour (it charges the customer). */
export function roundInMhpcoFavor(amount: number): number {
  return Math.ceil(amount);
}

function catalogEntry(item: ItemInput): CatalogEntry {
  const entry = CATALOG[item.type];
  if (entry === undefined) {
    throw new Error(`Unknown item type: ${item.type}`);
  }
  return entry;
}