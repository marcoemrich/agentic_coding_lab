import {
  COMPONENT_BUNDLE_PREMIUM,
  COMPONENT_BUNDLE_SIZE,
  CURSED_SURCHARGE_RATE,
  FIRST_CONTRACT_SURCHARGE_RATE,
  FLOAT_EPSILON,
  HIGH_ENCHANTMENT_QUOTE_THRESHOLD,
  HIGH_ENCHANTMENT_SURCHARGE_RATE,
  ITEM_CATALOG,
  LOYALTY_DISCOUNT_RATE,
  LOYALTY_YEARS_THRESHOLD,
  PAYOUT_CAP_MULTIPLIER,
  PROCESSING_FEE,
  SUBSEQUENT_CONTRACT_DISCOUNT_RATE,
} from './constants.js';
import type { Customer, InsuredItem } from './types.js';

export interface PolicyState {
  items: InsuredItem[];
  remainingCap: number;
}

function getItemSpec(type: string) {
  const spec = ITEM_CATALOG[type.toLowerCase()];
  if (!spec) {
    throw new Error(`Unknown item type: ${type}`);
  }
  return spec;
}

export function calculateInsuranceSum(items: InsuredItem[]): number {
  let sum = 0;
  for (const item of items) {
    sum += getItemSpec(item.type).insuranceValue;
  }
  return sum;
}

function getItemSurchargeMultiplier(item: InsuredItem): number {
  let multiplier = 1;
  if (item.cursed) {
    multiplier += CURSED_SURCHARGE_RATE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_QUOTE_THRESHOLD) {
    multiplier += HIGH_ENCHANTMENT_SURCHARGE_RATE;
  }
  return multiplier;
}

function calculateGroupPremium(items: InsuredItem[]): number {
  if (items.length === 0) {
    return 0;
  }
  const spec = getItemSpec(items[0].type);
  if (!spec.isComponent) {
    let total = 0;
    for (const item of items) {
      total += spec.basePremium * getItemSurchargeMultiplier(item);
    }
    return total;
  }

  const sorted = [...items].sort(
    (a, b) => getItemSurchargeMultiplier(b) - getItemSurchargeMultiplier(a),
  );
  let total = 0;
  const bundleItemBase = COMPONENT_BUNDLE_PREMIUM / COMPONENT_BUNDLE_SIZE;
  const bundleLimit = Math.floor(sorted.length / COMPONENT_BUNDLE_SIZE) * COMPONENT_BUNDLE_SIZE;

  for (let i = 0; i < sorted.length; i++) {
    const base = i < bundleLimit ? bundleItemBase : spec.basePremium;
    total += base * getItemSurchargeMultiplier(sorted[i]);
  }
  return total;
}

function calculateItemsPremium(items: InsuredItem[]): number {
  const groups = new Map<string, InsuredItem[]>();
  for (const item of items) {
    const key = item.type.toLowerCase();
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }

  let total = 0;
  for (const group of groups.values()) {
    total += calculateGroupPremium(group);
  }
  return total;
}

function getCustomerModifier(customer: Customer, isFirstContract: boolean): number {
  let modifier = 1;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD) {
    modifier -= LOYALTY_DISCOUNT_RATE;
  }
  if (isFirstContract) {
    modifier += FIRST_CONTRACT_SURCHARGE_RATE;
  } else {
    modifier -= SUBSEQUENT_CONTRACT_DISCOUNT_RATE;
  }
  return modifier;
}

export function createQuote(
  customer: Customer,
  items: InsuredItem[],
  isFirstContract: boolean,
): { premium: number; policy: PolicyState } {
  const itemsPremium = calculateItemsPremium(items);
  const modifier = getCustomerModifier(customer, isFirstContract);
  const rawPremium = itemsPremium * modifier + PROCESSING_FEE;
  const premium = Math.ceil(rawPremium - FLOAT_EPSILON);
  const insuranceSum = calculateInsuranceSum(items);

  return {
    premium,
    policy: {
      items,
      remainingCap: insuranceSum * PAYOUT_CAP_MULTIPLIER,
    },
  };
}
