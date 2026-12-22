import { Customer, Item } from "./types.js";
import { priceOf } from "./price-list.js";

/** Fee charged on every premium, in G. */
export const PROCESSING_FEE = 5;
/** Initial assessment surcharge on the first insurance of an item. */
export const FIRST_INSURANCE_RATE = 0.1;
/** Loyalty discount for long-standing customers. */
export const LOYALTY_RATE = 0.2;
/** Years of business required for the loyalty discount. */
export const LOYALTY_YEARS = 2;
/** Discount granted on every contract after the first. */
export const FOLLOW_UP_RATE = 0.15;
/** Risk surcharge for cursed items. */
export const CURSE_RATE = 0.5;
/** Risk surcharge for highly enchanted items. */
export const HIGH_ENCHANT_RATE = 0.3;
/** Enchantment level at which the high-enchantment surcharge applies. */
export const HIGH_ENCHANT_LEVEL = 5;
/** Number of alike components that form a building block. */
export const BLOCK_SIZE = 3;
/** Special base premium for a block of three alike components, in G. */
export const BLOCK_PREMIUM = 60;

const countByType = (items: Item[]): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }
  return counts;
};

const componentBase = (components: Item[]): number => {
  let total = 0;
  for (const [type, count] of countByType(components)) {
    total += count === BLOCK_SIZE ? BLOCK_PREMIUM : count * priceOf(type).basePremium;
  }
  return total;
};

const mainItemBase = (mainItems: Item[]): number =>
  mainItems.reduce((sum, item) => sum + priceOf(item.type).basePremium, 0);

/** Sum of all item base premiums, with the block discount applied to components. */
export const policyBasePremium = (items: Item[]): number => {
  const mainItems = items.filter((item) => !priceOf(item.type).component);
  const components = items.filter((item) => priceOf(item.type).component);
  return mainItemBase(mainItems) + componentBase(components);
};

/** Item-specific surcharges: curse and high enchantment, each on the item's base premium. */
export const itemSurcharge = (item: Item): number => {
  const base = priceOf(item.type).basePremium;
  const curse = item.cursed ? base * CURSE_RATE : 0;
  const enchantment = (item.enchantment ?? 0) >= HIGH_ENCHANT_LEVEL ? base * HIGH_ENCHANT_RATE : 0;
  return curse + enchantment;
};

const loyaltyDiscount = (base: number, customer: Customer): number =>
  customer.yearsWithMHPCO >= LOYALTY_YEARS ? base * LOYALTY_RATE : 0;

/**
 * Total premium for a quote. The MHPCO rounds in its own favour, so the
 * assembled (possibly fractional) premium is rounded up.
 */
export const quotePremium = (
  items: Item[],
  customer: Customer,
  isFollowUp: boolean,
): number => {
  const base = policyBasePremium(items);
  const surcharges = items.reduce((sum, item) => sum + itemSurcharge(item), 0);
  const assessment = base * FIRST_INSURANCE_RATE;
  const followUp = isFollowUp ? base * FOLLOW_UP_RATE : 0;
  const total = base + surcharges + assessment - loyaltyDiscount(base, customer) - followUp;
  return Math.ceil(total + PROCESSING_FEE);
};
