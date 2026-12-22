import { roundUpForOffice } from "./rounding.js";
import type { ItemInput } from "./types.js";

/** Insured value and base premium of the main items on the MHPCO price list. */
export interface PriceEntry {
  insuranceValue: number;
  basePremium: number;
}

export const MAIN_PRICES: Readonly<Record<string, PriceEntry>> = Object.freeze({
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
});

/** Insured value of a single component (rune, moonstone, ...). */
export const COMPONENT_INSURANCE_VALUE = 250;
/** Base premium of a single component. */
export const COMPONENT_BASE_PREMIUM = 25;
/** Base premium of a building block of alike components. */
export const COMPONENT_BLOCK_PREMIUM = 60;
/** Number of alike components forming a building block. */
export const COMPONENT_BLOCK_SIZE = 3;

/** Surcharge for cursed items (50 %). */
export const CURSED_SURCHARGE = 0.5;
/** Surcharge for highly enchanted items, i.e. enchantment level >= 5 (30 %). */
export const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
/** Enchantment level from which an item counts as highly enchanted. */
export const HIGH_ENCHANTMENT_LEVEL = 5;
/** Loyalty discount for long-standing customers, i.e. >= 2 years (20 %). */
export const LOYALTY_DISCOUNT = 0.2;
/** Years of business required for the loyalty discount. */
export const LOYALTY_YEARS = 2;
/** Surcharge on the very first insurance of a customer (10 %). */
export const FIRST_INSURANCE_SURCHARGE = 0.1;
/** Discount on every contract after the first one (15 %). */
export const REPEAT_CONTRACT_DISCOUNT = 0.15;
/** Processing fee added to every premium (5 G). */
export const PROCESSING_FEE = 5;

export interface QuoteContext {
  yearsWithMHPCO: number;
  /** 1 for the first contract of the customer, 2 for the second, ... */
  contractNumber: number;
}

export interface QuoteOutcome {
  premium: number;
  insuranceSum: number;
}

export function isComponent(type: string): boolean {
  return !(type in MAIN_PRICES);
}

export function priceOf(type: string): PriceEntry | undefined {
  return MAIN_PRICES[type];
}

/** Risk factor of a single item: cursed surcharge and highly enchanted surcharge. */
export function riskFactor(item: ItemInput): number {
  let factor = 1;
  if (item.cursed === true) {
    factor += CURSED_SURCHARGE;
  }
  if ((item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL) {
    factor += HIGH_ENCHANTMENT_SURCHARGE;
  }
  return factor;
}

/** Customer level factor: loyalty discount plus first / repeat contract adjustment. */
export function customerFactor(context: QuoteContext): number {
  let factor = 1;
  if (context.yearsWithMHPCO >= LOYALTY_YEARS) {
    factor -= LOYALTY_DISCOUNT;
  }
  if (context.contractNumber <= 1) {
    factor += FIRST_INSURANCE_SURCHARGE;
  } else {
    factor -= REPEAT_CONTRACT_DISCOUNT;
  }
  return factor;
}

function chunk<T>(values: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < values.length; index += size) {
    chunks.push(values.slice(index, index + size));
  }
  return chunks;
}

function groupByType(items: ItemInput[]): Map<string, ItemInput[]> {
  const groups = new Map<string, ItemInput[]>();
  for (const item of items) {
    const bucket = groups.get(item.type);
    if (bucket === undefined) {
      groups.set(item.type, [item]);
    } else {
      bucket.push(item);
    }
  }
  return groups;
}

/** Risk adjusted premium of the components of one kind. */
function componentPremium(components: ItemInput[]): number {
  const blocks = chunk(components, COMPONENT_BLOCK_SIZE);
  let total = 0;
  for (const block of blocks) {
    const isBuildingBlock = block.length === COMPONENT_BLOCK_SIZE;
    const perComponent = isBuildingBlock
      ? COMPONENT_BLOCK_PREMIUM / COMPONENT_BLOCK_SIZE
      : COMPONENT_BASE_PREMIUM;
    for (const component of block) {
      total += perComponent * riskFactor(component);
    }
  }
  return total;
}

function mainPremium(items: ItemInput[]): number {
  let total = 0;
  for (const item of items) {
    const price = priceOf(item.type);
    if (price === undefined) {
      continue;
    }
    total += price.basePremium * riskFactor(item);
  }
  return total;
}

function insuranceSum(items: ItemInput[]): number {
  let total = 0;
  for (const item of items) {
    if (isComponent(item.type)) {
      total += COMPONENT_INSURANCE_VALUE;
    } else {
      total += (priceOf(item.type) ?? { insuranceValue: 0 }).insuranceValue;
    }
  }
  return total;
}

/** Computes the premium for a list of items. */
export function quote(items: ItemInput[], context: QuoteContext): QuoteOutcome {
  const mains = items.filter((item) => !isComponent(item.type));
  const components = items.filter((item) => isComponent(item.type));

  let subtotal = mainPremium(mains);
  for (const group of groupByType(components).values()) {
    subtotal += componentPremium(group);
  }

  const premium = roundUpForOffice(subtotal * customerFactor(context)) + PROCESSING_FEE;
  return { premium, insuranceSum: insuranceSum(items) };
}
