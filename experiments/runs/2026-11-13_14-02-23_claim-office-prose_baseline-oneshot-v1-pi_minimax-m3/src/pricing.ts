import { ItemInput, Policy, PolicyItem } from './types.js';

export interface PriceEntry {
  insuredValue: number;
  basePremium: number;
}

export const SWORD: PriceEntry = { insuredValue: 1000, basePremium: 100 };
export const AMULET: PriceEntry = { insuredValue: 600, basePremium: 60 };
export const STAFF: PriceEntry = { insuredValue: 800, basePremium: 80 };
export const POTION: PriceEntry = { insuredValue: 400, basePremium: 40 };
export const COMPONENT: PriceEntry = { insuredValue: 250, basePremium: 25 };

export const COMPONENT_TYPES = ['rune', 'moonstone'] as const;

export const BLOCK_SIZE = 3;
export const BLOCK_BASE_PREMIUM = 60;
export const BLOCK_ITEM_PREMIUM = BLOCK_BASE_PREMIUM / BLOCK_SIZE;

export const CURSE_FACTOR = 1.5;
export const HIGH_ENCHANTMENT_FACTOR = 1.3;
export const HIGH_ENCHANTMENT_LEVEL = 5;

export const LOYALTY_YEARS = 2;
export const LOYALTY_FACTOR = 0.8;
export const INITIAL_ASSESSMENT_FACTOR = 1.1;
export const REPEAT_CONTRACT_FACTOR = 0.85;
export const PROCESSING_FEE = 5;
export const CAP_FACTOR = 2;

export function priceEntryFor(type: string): PriceEntry {
  switch (type) {
    case 'sword':
      return SWORD;
    case 'amulet':
      return AMULET;
    case 'staff':
      return STAFF;
    case 'potion':
      return POTION;
    default:
      return COMPONENT;
  }
}

export function isComponent(type: string): boolean {
  return (COMPONENT_TYPES as readonly string[]).includes(type);
}

/**
 * Base premium of every single item. Alike components are bundled into
 * building blocks of three which carry a special (cheaper) base premium.
 */
export function basePremiums(items: ItemInput[]): number[] {
  const result: number[] = new Array<number>(items.length).fill(0);
  const componentTypes = [...new Set(items.filter((i) => isComponent(i.type)).map((i) => i.type))];

  for (const type of componentTypes) {
    const indices = items.map((it, index) => (it.type === type ? index : -1)).filter((i) => i >= 0);
    const blocks = Math.floor(indices.length / BLOCK_SIZE);
    indices.forEach((index, position) => {
      result[index] = position < blocks * BLOCK_SIZE ? BLOCK_ITEM_PREMIUM : COMPONENT.basePremium;
    });
  }

  items.forEach((item, index) => {
    if (!isComponent(item.type)) {
      result[index] = priceEntryFor(item.type).basePremium;
    }
  });

  return result;
}

export function riskFactor(item: ItemInput): number {
  let factor = 1;
  if (item.cursed === true) {
    factor *= CURSE_FACTOR;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    factor *= HIGH_ENCHANTMENT_FACTOR;
  }
  return factor;
}

export function premiumOfItem(item: ItemInput, basePremium: number): number {
  return basePremium * riskFactor(item);
}

export function insuredValueOf(type: string): number {
  return priceEntryFor(type).insuredValue;
}

export function buildPolicy(items: ItemInput[]): Policy {
  const bases = basePremiums(items);
  const policyItems: PolicyItem[] = items.map((item, index) => ({
    type: item.type,
    basePremium: bases[index],
    insuredValue: insuredValueOf(item.type),
    material: item.material ?? '',
    enchantment: item.enchantment ?? 0,
    cursed: item.cursed === true,
  }));
  const insuranceSum = policyItems.reduce((sum, item) => sum + item.insuredValue, 0);
  return { items: policyItems, insuranceSum, cap: insuranceSum * CAP_FACTOR, paid: 0 };
}
