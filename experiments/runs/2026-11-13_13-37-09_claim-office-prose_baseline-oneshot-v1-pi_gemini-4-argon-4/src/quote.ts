import {
  COMPONENT_BUNDLE_BASE_PREMIUM,
  COMPONENT_BUNDLE_SIZE,
  CURSED_SURCHARGE_RATE,
  DEFAULT_COMPONENT_PRICE,
  EPSILON,
  FIRST_CONTRACT_SURCHARGE_RATE,
  HIGH_ENCHANTMENT_PREMIUM_THRESHOLD,
  HIGH_ENCHANTMENT_SURCHARGE_RATE,
  LOYALTY_DISCOUNT_RATE,
  LOYALTY_YEARS_THRESHOLD,
  POLICY_CAP_MULTIPLIER,
  PRICE_LIST,
  PROCESSING_FEE,
  SUBSEQUENT_CONTRACT_DISCOUNT_RATE,
} from './constants.js';
import { Customer, InsuredItem, Policy } from './types.js';

function getItemSpec(type: string) {
  return PRICE_LIST[type] ?? DEFAULT_COMPONENT_PRICE;
}

function getItemRiskMultiplier(item: InsuredItem): number {
  let multiplier = 1;
  if (item.cursed) {
    multiplier += CURSED_SURCHARGE_RATE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_PREMIUM_THRESHOLD) {
    multiplier += HIGH_ENCHANTMENT_SURCHARGE_RATE;
  }
  return multiplier;
}

function computeComponentGroupPremium(items: InsuredItem[]): number {
  const bundlePremiumPerItem = COMPONENT_BUNDLE_BASE_PREMIUM / COMPONENT_BUNDLE_SIZE;
  const standardPremium = DEFAULT_COMPONENT_PRICE.basePremium;
  const bundleCount = Math.floor(items.length / COMPONENT_BUNDLE_SIZE);
  const bundledItemCount = bundleCount * COMPONENT_BUNDLE_SIZE;

  const sortedMultipliers = items.map(getItemRiskMultiplier).sort((a, b) => a - b);

  return sortedMultipliers.reduce((sum, multiplier, index) => {
    const base = index < bundledItemCount ? bundlePremiumPerItem : standardPremium;
    return sum + base * multiplier;
  }, 0);
}

function computeItemsPremium(items: InsuredItem[]): number {
  const componentGroups = new Map<string, InsuredItem[]>();
  let mainItemsTotal = 0;

  for (const item of items) {
    const spec = getItemSpec(item.type);
    if (spec.isComponent) {
      const group = componentGroups.get(item.type) ?? [];
      group.push(item);
      componentGroups.set(item.type, group);
    } else {
      mainItemsTotal += spec.basePremium * getItemRiskMultiplier(item);
    }
  }

  let componentsTotal = 0;
  for (const group of componentGroups.values()) {
    componentsTotal += computeComponentGroupPremium(group);
  }

  return mainItemsTotal + componentsTotal;
}

function applyCustomerModifiers(amount: number, customer: Customer, isFirstContract: boolean): number {
  let modified = amount;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD) {
    modified *= 1 - LOYALTY_DISCOUNT_RATE;
  }
  if (isFirstContract) {
    modified *= 1 + FIRST_CONTRACT_SURCHARGE_RATE;
  } else {
    modified *= 1 - SUBSEQUENT_CONTRACT_DISCOUNT_RATE;
  }
  return modified;
}

export function createQuote(
  items: InsuredItem[],
  customer: Customer,
  isFirstContract: boolean,
): { premium: number; policy: Policy } {
  const itemsPremium = computeItemsPremium(items);
  const modifiedPremium = applyCustomerModifiers(itemsPremium, customer, isFirstContract);
  const rawPremium = modifiedPremium + PROCESSING_FEE;
  const premium = Math.ceil(rawPremium - EPSILON);

  const insuranceSum = items.reduce((sum, item) => sum + getItemSpec(item.type).value, 0);
  const policy: Policy = {
    items: [...items],
    insuranceSum,
    remainingCap: insuranceSum * POLICY_CAP_MULTIPLIER,
  };

  return { premium, policy };
}
