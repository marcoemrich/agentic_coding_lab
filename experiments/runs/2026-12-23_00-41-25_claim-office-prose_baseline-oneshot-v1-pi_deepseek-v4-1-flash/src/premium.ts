import {
  COMPONENT_BASE_PREMIUM,
  COMPONENT_BLOCK_PREMIUM,
  COMPONENT_BLOCK_SIZE,
  isMainItem,
  mainItemSpec,
} from './catalog';
import type { Customer, Item } from './types';

export const CURSED_SURCHARGE = 0.5;
export const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
export const HIGH_ENCHANTMENT_THRESHOLD = 5;
export const LOYALTY_DISCOUNT = 0.2;
export const LOYALTY_YEARS_THRESHOLD = 2;
export const FIRST_CONTRACT_SURCHARGE = 0.1;
export const SUBSEQUENT_CONTRACT_DISCOUNT = 0.15;
export const PROCESSING_FEE = 5;
const ROUNDING_EPSILON = 1e-9;
const SHARE_COUNT = COMPONENT_BLOCK_SIZE;

function roundUpInOfficeFavor(value: number): number {
  return Math.ceil(value - ROUNDING_EPSILON);
}

function riskMultiplier(item: Item): number {
  let multiplier = 1;
  if (item.cursed === true) {
    multiplier *= 1 + CURSED_SURCHARGE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
    multiplier *= 1 + HIGH_ENCHANTMENT_SURCHARGE;
  }
  return multiplier;
}

function componentBaseShares(group: Item[]): number[] {
  const blockCount = Math.floor(group.length / COMPONENT_BLOCK_SIZE);
  const blockedItems = blockCount * COMPONENT_BLOCK_SIZE;
  const blockShare = COMPONENT_BLOCK_PREMIUM / SHARE_COUNT;
  return group.map((_, index) =>
    index < blockedItems ? blockShare : COMPONENT_BASE_PREMIUM,
  );
}

function itemBasePremium(item: Item): number {
  if (isMainItem(item.type)) {
    return mainItemSpec(item.type).basePremium;
  }
  return COMPONENT_BASE_PREMIUM;
}

function adjustedMainItem(item: Item): number {
  return itemBasePremium(item) * riskMultiplier(item);
}

function sumComponentGroup(group: Item[]): number {
  const shares = componentBaseShares(group);
  return group.reduce(
    (total, item, index) => total + shares[index] * riskMultiplier(item),
    0,
  );
}

function itemsPremium(items: Item[]): number {
  let total = 0;
  const componentGroups = new Map<string, Item[]>();

  for (const item of items) {
    if (isMainItem(item.type)) {
      total += adjustedMainItem(item);
      continue;
    }
    const group = componentGroups.get(item.type) ?? [];
    group.push(item);
    componentGroups.set(item.type, group);
  }

  for (const group of componentGroups.values()) {
    total += sumComponentGroup(group);
  }

  return total;
}

function contractMultiplier(customer: Customer, isFirstContract: boolean): number {
  let multiplier = 1;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD) {
    multiplier *= 1 - LOYALTY_DISCOUNT;
  }
  if (isFirstContract) {
    multiplier *= 1 + FIRST_CONTRACT_SURCHARGE;
  } else {
    multiplier *= 1 - SUBSEQUENT_CONTRACT_DISCOUNT;
  }
  return multiplier;
}

export function calculatePremium(
  items: Item[],
  customer: Customer,
  isFirstContract: boolean,
): number {
  const base = itemsPremium(items);
  const adjusted = base * contractMultiplier(customer, isFirstContract);
  return roundUpInOfficeFavor(adjusted + PROCESSING_FEE);
}
