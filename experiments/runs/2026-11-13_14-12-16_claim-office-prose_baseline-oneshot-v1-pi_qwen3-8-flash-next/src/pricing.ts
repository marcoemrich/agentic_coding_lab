import type { InsuredItem } from './office.js';

/** A line of the venerable MHPCO price list, in G. */
export interface Price {
  insured: number;
  basePremium: number;
}

/** Main items: insurance value and base premium per the price list. */
export const MAIN_PRICES: Record<string, Price> = {
  sword: { insured: 1000, basePremium: 100 },
  amulet: { insured: 600, basePremium: 60 },
  staff: { insured: 800, basePremium: 80 },
  potion: { insured: 400, basePremium: 40 },
};

/** Components are priced uniformly and come in special building blocks. */
export const COMPONENT_TYPES: ReadonlySet<string> = new Set(['rune', 'moonstone']);

export const COMPONENT_PRICE: Price = { insured: 250, basePremium: 25 };

/** A building block of 3 alike components is offered at a special premium. */
export const COMPONENT_BLOCK_SIZE = 3;
export const COMPONENT_BLOCK_PREMIUM = 60;

// Risk surcharges and customer-level modifiers, in percent.
export const CURSED_SURCHARGE = 50;
export const HIGH_ENCHANTMENT_LEVEL = 5;
export const HIGH_ENCHANTMENT_SURCHARGE = 30;
export const LOYALTY_YEARS = 2;
export const LOYALTY_DISCOUNT = 20;
export const FIRST_CONTRACT_SURCHARGE = 10;
export const REPEAT_CONTRACT_DISCOUNT = 15;
/** Flat fee added to every premium, in G. */
export const PROCESSING_FEE = 5;

const ONE_HUNDRED = 100;
/** Denominator of the combined rational used by {@link quotePremium}. */
const SCALE = ONE_HUNDRED * ONE_HUNDRED * ONE_HUNDRED;

export function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

/** The price-list entry for an item; unknown types are not insured. */
export function priceOf(item: InsuredItem): Price {
  if (isComponent(item.type)) return COMPONENT_PRICE;
  return MAIN_PRICES[item.type] ?? { insured: 0, basePremium: 0 };
}

/** Insurance value of one item in G. */
export function insuredValueOf(item: InsuredItem): number {
  return priceOf(item).insured;
}

/**
 * Base premium (G) of one item before risk surcharges.
 *
 * Components share the "building block" deal: every full group of three
 * alike components is billed as one block (20 G each), and only leftover
 * single components are billed at the regular 25 G.
 */
export function basePremiumOf(item: InsuredItem, items: InsuredItem[]): number {
  if (!isComponent(item.type)) return priceOf(item).basePremium;
  const sameType = items.filter((i) => i.type === item.type);
  const position = sameType.indexOf(item);
  const blockPositions =
    Math.floor(sameType.length / COMPONENT_BLOCK_SIZE) * COMPONENT_BLOCK_SIZE;
  return position < blockPositions
    ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE
    : COMPONENT_PRICE.basePremium;
}

/** Total risk surcharge (percent) applicable to one item. */
function riskSurchargeOf(item: InsuredItem): number {
  let surcharge = 0;
  if (item.cursed) surcharge += CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) surcharge += HIGH_ENCHANTMENT_SURCHARGE;
  return surcharge;
}

/**
 * Total premium of a quote in whole G, rounded up in the MHPCO's favor.
 *
 * The customer-level modifiers are applied in the order of the policy
 * booklet — loyalty discount, then the first-contract surcharge or the
 * repeat-contract discount — and the 5 G processing fee is added last.
 * Everything is combined into one exact rational (integer arithmetic) and
 * rounded only once, at the very end.
 *
 * @param contractIndex zero-based number of the customer's previous quotes
 */
export function quotePremium(
  items: InsuredItem[],
  yearsWithMHPCO: number,
  contractIndex: number,
): number {
  let numerator = 0;
  for (const item of items) {
    numerator += basePremiumOf(item, items) * (ONE_HUNDRED + riskSurchargeOf(item));
  }
  const loyaltyFactor =
    yearsWithMHPCO >= LOYALTY_YEARS ? ONE_HUNDRED - LOYALTY_DISCOUNT : ONE_HUNDRED;
  numerator *= loyaltyFactor;
  const contractFactor =
    contractIndex === 0
      ? ONE_HUNDRED + FIRST_CONTRACT_SURCHARGE
      : ONE_HUNDRED - REPEAT_CONTRACT_DISCOUNT;
  numerator *= contractFactor;
  return Math.ceil((numerator + PROCESSING_FEE * SCALE) / SCALE);
}
