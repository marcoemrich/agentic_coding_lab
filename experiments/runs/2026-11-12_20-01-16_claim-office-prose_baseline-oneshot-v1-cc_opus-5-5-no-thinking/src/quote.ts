import { Customer, Item } from './types.js';
import {
  COMPONENT_BLOCK_PREMIUM,
  COMPONENT_BLOCK_SIZE,
  isComponent,
  priceOf,
} from './priceList.js';

export const CURSED_SURCHARGE = 0.5;
export const HIGH_ENCHANTMENT_THRESHOLD = 5;
export const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
export const LOYALTY_YEARS = 2;
export const LOYALTY_DISCOUNT = 0.2;
export const FIRST_INSURANCE_SURCHARGE = 0.1;
export const FOLLOW_UP_DISCOUNT = 0.15;
export const PROCESSING_FEE = 5;
const ROUNDING_PRECISION = 1e6;

export interface QuoteContext {
  customer: Customer;
  /** Number of contracts this customer already concluded before this one. */
  previousContracts: number;
}

function riskFactor(item: Item): number {
  let factor = 1;
  if (item.cursed) factor += CURSED_SURCHARGE;
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD) factor += HIGH_ENCHANTMENT_SURCHARGE;
  return factor;
}

function componentKey(item: Item): string {
  return JSON.stringify([item.type, item.material ?? '', item.enchantment ?? 0, !!item.cursed]);
}

/** Sum of item base premiums including item-level risk surcharges. */
export function itemsPremium(items: Item[]): number {
  let total = 0;
  const componentGroups = new Map<string, Item[]>();

  for (const item of items) {
    if (isComponent(item.type)) {
      const key = componentKey(item);
      const group = componentGroups.get(key) ?? [];
      group.push(item);
      componentGroups.set(key, group);
    } else {
      total += priceOf(item.type).basePremium * riskFactor(item);
    }
  }

  for (const group of componentGroups.values()) {
    const factor = riskFactor(group[0]);
    const blocks = Math.floor(group.length / COMPONENT_BLOCK_SIZE);
    const singles = group.length % COMPONENT_BLOCK_SIZE;
    const base = blocks * COMPONENT_BLOCK_PREMIUM + singles * priceOf(group[0].type).basePremium;
    total += base * factor;
  }

  return total;
}

/** Rounds up (in MHPCO's favor), tolerating floating point noise. */
export function roundUp(value: number): number {
  return Math.ceil(Math.round(value * ROUNDING_PRECISION) / ROUNDING_PRECISION);
}

export function quotePremium(items: Item[], ctx: QuoteContext): number {
  let premium = itemsPremium(items);
  if (ctx.customer.yearsWithMHPCO >= LOYALTY_YEARS) premium *= 1 - LOYALTY_DISCOUNT;
  if (ctx.previousContracts === 0) {
    if (ctx.customer.yearsWithMHPCO === 0) premium *= 1 + FIRST_INSURANCE_SURCHARGE;
  } else {
    premium *= 1 - FOLLOW_UP_DISCOUNT;
  }
  return roundUp(premium) + PROCESSING_FEE;
}

export function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + priceOf(item.type).insuredValue, 0);
}
