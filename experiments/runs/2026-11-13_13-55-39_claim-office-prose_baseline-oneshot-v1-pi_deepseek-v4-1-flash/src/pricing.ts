import type { Customer, Item } from './types.js';

interface PriceEntry {
  readonly value: number;
  readonly premium: number;
}

/** MHPCO price list for main items. */
export const MAIN_ITEM_PRICES: Readonly<Record<string, PriceEntry>> = {
  sword: { value: 1000, premium: 100 },
  amulet: { value: 600, premium: 60 },
  staff: { value: 800, premium: 80 },
  potion: { value: 400, premium: 40 },
};

export const COMPONENT_VALUE = 250;
export const COMPONENT_PREMIUM = 25;
export const BLOCK_SIZE = 3;
export const BLOCK_PREMIUM = 60;

export const CURSED_RATE = 0.5;
export const HIGH_ENCHANTMENT_RATE = 0.3;
export const HIGH_ENCHANTMENT_THRESHOLD = 5;

export const LOYALTY_RATE = 0.2;
export const LOYALTY_YEARS = 2;
export const FIRST_INSURANCE_RATE = 0.1;
export const FOLLOW_UP_RATE = 0.15;
export const PROCESSING_FEE = 5;

export interface Quote {
  readonly premium: number;
  readonly insuranceSum: number;
}

const COMPONENT_TYPES = new Set(['rune', 'moonstone']);

function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

function unitBasePremium(type: string): number {
  const main = MAIN_ITEM_PRICES[type];
  if (main) return main.premium;
  if (isComponent(type)) return COMPONENT_PREMIUM;
  throw new Error(`Unknown item type: ${type}`);
}

function unitInsuranceValue(type: string): number {
  const main = MAIN_ITEM_PRICES[type];
  if (main) return main.value;
  if (isComponent(type)) return COMPONENT_VALUE;
  throw new Error(`Unknown item type: ${type}`);
}

/** Base premium for a group of items sharing the same type. */
function groupBasePremium(type: string, count: number): number {
  if (isComponent(type)) {
    return count === BLOCK_SIZE ? BLOCK_PREMIUM : count * COMPONENT_PREMIUM;
  }
  return unitBasePremium(type) * count;
}

function itemSurcharge(item: Item): number {
  const base = unitBasePremium(item.type);
  let surcharge = 0;
  if (item.cursed) surcharge += base * CURSED_RATE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) {
    surcharge += base * HIGH_ENCHANTMENT_RATE;
  }
  return surcharge;
}

interface Group {
  readonly type: string;
  readonly items: Item[];
}

function groupByType(items: Item[]): Group[] {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const existing = groups.get(item.type);
    if (existing) existing.push(item);
    else groups.set(item.type, [item]);
  }
  return [...groups.entries()].map(([type, grouped]) => ({ type, items: grouped }));
}

/** Policy-wide modifier rates, expressed as a signed fraction of the base. */
/**
 * Policy-wide modifier rate. Every quote counts as a first insurance for its
 * items, so the assessment surcharge applies even on follow-up contracts.
 */
function policyRate(yearsWithMHPCO: number, contractIndex: number): number {
  let rate = FIRST_INSURANCE_RATE;
  if (yearsWithMHPCO >= LOYALTY_YEARS) rate -= LOYALTY_RATE;
  if (contractIndex > 0) rate -= FOLLOW_UP_RATE;
  return rate;
}

export function quotePremium(
  items: Item[],
  customer: Customer,
  contractIndex: number,
): Quote {
  const groups = groupByType(items);
  let policyBase = 0;
  let surcharges = 0;
  let insuranceSum = 0;

  for (const group of groups) {
    policyBase += groupBasePremium(group.type, group.items.length);
    for (const item of group.items) {
      surcharges += itemSurcharge(item);
      insuranceSum += unitInsuranceValue(item.type);
    }
  }

  const rate = policyRate(customer.yearsWithMHPCO, contractIndex);
  const raw = policyBase + surcharges + policyBase * rate + PROCESSING_FEE;
  return { premium: Math.ceil(raw), insuranceSum };
}
