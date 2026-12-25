import { Item, priceOf } from "./catalog";

export interface Customer {
  yearsWithMHPCO: number;
}

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;
const HUNDRED_PERCENT = 100;
const CURSED_SURCHARGE = 50;
const ENCHANTED_SURCHARGE = 30;
const ENCHANTED_LEVEL = 5;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 10;
const FOLLOW_UP_DISCOUNT = 15;

function riskPercent(item: Item): number {
  const curse = item.cursed ? CURSED_SURCHARGE : 0;
  const enchanted = (item.enchantment ?? 0) >= ENCHANTED_LEVEL ? ENCHANTED_SURCHARGE : 0;
  return curse + enchanted;
}

/** Premiums are kept in hundredths of G so that no rounding happens before the end. */
function itemCents(basePremium: number, item: Item): number {
  return basePremium * (HUNDRED_PERCENT + riskPercent(item));
}

/**
 * Prices alike components. Each member of a block carries an equal share of the
 * block premium. The least risky components form the blocks (MHPCO's favor).
 */
function componentCents(components: Item[]): number {
  const sorted = [...components].sort((a, b) => riskPercent(a) - riskPercent(b));
  const inBlocks = sorted.length - (sorted.length % BLOCK_SIZE);
  return sorted.reduce((sum, item, index) => {
    const share = index < inBlocks ? BLOCK_PREMIUM / BLOCK_SIZE : priceOf(item.type).basePremium;
    return sum + itemCents(share, item);
  }, 0);
}

function itemsCents(items: Item[]): number {
  const components = new Map<string, Item[]>();
  let total = 0;
  for (const item of items) {
    const price = priceOf(item.type);
    if (price.isComponent) {
      components.set(item.type, [...(components.get(item.type) ?? []), item]);
    } else {
      total += itemCents(price.basePremium, item);
    }
  }
  return [...components.values()].reduce((sum, group) => sum + componentCents(group), total);
}

function policyPercent(customer: Customer, previousContracts: number): number {
  const loyalty = customer.yearsWithMHPCO >= LOYALTY_YEARS ? -LOYALTY_DISCOUNT : 0;
  const history = previousContracts === 0 ? FIRST_INSURANCE_SURCHARGE : -FOLLOW_UP_DISCOUNT;
  return HUNDRED_PERCENT + loyalty + history;
}

export function quotePremium(items: Item[], customer: Customer, previousContracts: number): number {
  const scaled = itemsCents(items) * policyPercent(customer, previousContracts);
  return Math.ceil(scaled / (HUNDRED_PERCENT * HUNDRED_PERCENT)) + PROCESSING_FEE;
}
