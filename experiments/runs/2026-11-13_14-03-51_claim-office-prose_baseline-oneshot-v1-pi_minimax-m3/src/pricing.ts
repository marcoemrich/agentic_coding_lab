/* eslint-disable no-magic-numbers */
import { ComponentType, Item, MainItemType } from "./types.js";

/** Price list of the MHPCO: insurance value and base premium per main item. */
export const MAIN_ITEMS: Record<MainItemType, { value: number; base: number }> = {
  sword: { value: 1000, base: 100 },
  amulet: { value: 600, base: 60 },
  staff: { value: 800, base: 80 },
  potion: { value: 400, base: 40 },
};

/** Components are insured at 250 G each, with a base premium of 25 G. */
export const COMPONENT_VALUE = 250;
export const COMPONENT_BASE = 25;

/** A building block of exactly 3 alike components carries a special base premium. */
export const BLOCK_SIZE = 3;
export const BLOCK_BASE = 60;

/** Component types known to the office. */
export const COMPONENT_TYPES: readonly ComponentType[] = ["rune", "moonstone"];

/** Risk surcharge for cursed items (50 % of the item's base premium). */
export const CURSE_SURCHARGE = 1 / 2;
/** Risk surcharge for highly enchanted items, level >= 5 (30 % of the item's base premium). */
export const ENCHANTMENT_SURCHARGE = 3 / 10;
/** Enchantment level from which on an item counts as highly enchanted. */
export const HIGH_ENCHANTMENT = 5;

/** Discount for long-standing customers (>= 2 years with the MHPCO). */
export const LOYALTY_DISCOUNT = 1 / 5;
export const LOYALTY_YEARS = 2;
/** Surcharge for a first insurance; every quoted item is a first insurance. */
export const FIRST_INSURANCE_SURCHARGE = 1 / 10;
/** Discount for every contract after the customer's first one. */
export const FOLLOW_UP_DISCOUNT = 3 / 20;
/** Processing fee added to every premium. */
export const PROCESSING_FEE = 5;

/** All item types the office knows about. */
export function isMainItem(type: string): type is MainItemType {
  return Object.prototype.hasOwnProperty.call(MAIN_ITEMS, type);
}

export function isComponent(type: string): type is ComponentType {
  return (COMPONENT_TYPES as readonly string[]).includes(type);
}

/** The base premium of a single item of the given type. */
export function itemBasePremium(type: string): number {
  if (isMainItem(type)) {
    return MAIN_ITEMS[type].base;
  }
  if (isComponent(type)) {
    return COMPONENT_BASE;
  }
  throw new Error(`unknown item type: ${type}`);
}

/** The insurance value of a single item of the given type. */
export function itemInsuranceValue(type: string): number {
  if (isMainItem(type)) {
    return MAIN_ITEMS[type].value;
  }
  if (isComponent(type)) {
    return COMPONENT_VALUE;
  }
  throw new Error(`unknown item type: ${type}`);
}

/**
 * The base premium of a whole list of items.
 *
 * Main items are priced individually. Components are grouped by type: a group
 * of exactly 3 alike components is offered as a building block at the special
 * base premium of 60 G; every other group is priced per component.
 */
export function policyBasePremium(items: Item[]): number {
  const componentCounts = new Map<string, number>();
  let total = 0;

  for (const item of items) {
    if (isMainItem(item.type)) {
      total += MAIN_ITEMS[item.type].base;
    } else if (isComponent(item.type)) {
      componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
    } else {
      throw new Error(`unknown item type: ${item.type}`);
    }
  }

  for (const count of componentCounts.values()) {
    total += count === BLOCK_SIZE ? BLOCK_BASE : count * COMPONENT_BASE;
  }

  return total;
}

/** The sum of the insurance values of all insured items. */
export function policyInsuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemInsuranceValue(item.type), 0);
}

/**
 * The item-specific risk surcharges: the curse surcharge and the high
 * enchantment surcharge are computed on the base premium of the affected item.
 */
export function policySurcharges(items: Item[]): number {
  return items.reduce((sum, item) => {
    const base = itemBasePremium(item.type);
    let surcharge = 0;
    if (item.cursed === true) {
      surcharge += base * CURSE_SURCHARGE;
    }
    if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT) {
      surcharge += base * ENCHANTMENT_SURCHARGE;
    }
    return sum + surcharge;
  }, 0);
}

/** Floating point tolerance used when rounding. */
const EPSILON = 1e-9;

/** Round an amount up to whole G, in the MHPCO's favour. */
export function roundUp(amount: number): number {
  // Tolerate floating point noise around whole amounts.
  if (Math.abs(amount - Math.round(amount)) < EPSILON) {
    return Math.round(amount);
  }
  return Math.ceil(amount);
}

/** Context a premium is computed in. */
export interface PremiumContext {
  /** Years the customer has been doing business with the MHPCO. */
  yearsWithMHPCO: number;
  /** Number of contracts the customer held before this one (0 = first contract). */
  contractsBefore: number;
}

/**
 * The total premium of a quote.
 *
 * Policy-wide modifiers (first insurance surcharge, loyalty discount,
 * follow-up contract discount) are computed on the policy base premium; the
 * item-specific surcharges are added on top; the processing fee is added last.
 */
export function computePremium(items: Item[], context: PremiumContext): number {
  const base = policyBasePremium(items);
  const surcharges = policySurcharges(items);

  let premium = base + surcharges;

  // Every quoted item is treated as a first insurance.
  premium += base * FIRST_INSURANCE_SURCHARGE;

  // Long-standing customers get a loyalty discount.
  if (context.yearsWithMHPCO >= LOYALTY_YEARS) {
    premium -= base * LOYALTY_DISCOUNT;
  }

  // Every contract after the first one gets a follow-up discount.
  if (context.contractsBefore > 0) {
    premium -= base * FOLLOW_UP_DISCOUNT;
  }

  // Processing fee.
  premium += PROCESSING_FEE;

  return roundUp(premium);
}

