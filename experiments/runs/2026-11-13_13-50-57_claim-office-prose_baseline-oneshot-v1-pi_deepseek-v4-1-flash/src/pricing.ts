/** Premium calculation for MHPCO policies. */
import { UnknownItemTypeError } from './errors';
import type { Customer, Item } from './types';

interface PriceEntry {
  insurance: number;
  basePremium: number;
}

/** Main-item price list: insurance value and base premium in G. */
const PRICE_LIST: Readonly<Record<string, PriceEntry>> = {
  sword: { insurance: 1000, basePremium: 100 },
  amulet: { insurance: 600, basePremium: 60 },
  staff: { insurance: 800, basePremium: 80 },
  potion: { insurance: 400, basePremium: 40 },
};

const COMPONENT_INSURANCE = 250;
const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_TYPES: ReadonlySet<string> = new Set(['rune', 'moonstone']);

/** A building block is exactly three alike components. */
const BLOCK_SIZE = 3;
const BLOCK_BASE_PREMIUM = 60;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_THRESHOLD = 5;

const LOYALTY_DISCOUNT = 0.2;
const LOYALTY_YEARS_THRESHOLD = 2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const FOLLOW_UP_DISCOUNT = 0.15;

const PROCESSING_FEE = 5;

const ZERO = 0;

export interface QuoteContext {
  customer: Customer;
  /** Zero-based index of this contract among the customer's quotes. */
  contractIndex: number;
}

export interface QuoteResult {
  premium: number;
}

export function isComponent(type: string): boolean {
  return COMPONENT_TYPES.has(type);
}

export function isKnownType(type: string): boolean {
  return isComponent(type) || Object.hasOwn(PRICE_LIST, type);
}

export function insuranceValue(type: string): number {
  if (isComponent(type)) return COMPONENT_INSURANCE;
  return requirePrice(type).insurance;
}

function requirePrice(type: string): PriceEntry {
  const entry = PRICE_LIST[type];
  if (!entry) throw new UnknownItemTypeError(type);
  return entry;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, ZERO);
}

function countComponents(items: Item[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (isComponent(item.type)) counts.set(item.type, (counts.get(item.type) ?? ZERO) + 1);
  }
  return counts;
}

/** Base premium per item, applying the block discount to components. */
function basePremiums(items: Item[]): number[] {
  const counts = countComponents(items);
  return items.map((item) => {
    if (!isComponent(item.type)) return requirePrice(item.type).basePremium;
    const blocked = counts.get(item.type) === BLOCK_SIZE;
    return blocked ? BLOCK_BASE_PREMIUM / BLOCK_SIZE : COMPONENT_BASE_PREMIUM;
  });
}

function itemSurcharge(item: Item, basePremium: number): number {
  const cursed = item.cursed === true ? basePremium * CURSED_SURCHARGE : ZERO;
  const enchanted =
    (item.enchantment ?? ZERO) >= HIGH_ENCHANTMENT_THRESHOLD
      ? basePremium * HIGH_ENCHANTMENT_SURCHARGE
      : ZERO;
  return cursed + enchanted;
}

function policyAdjustment(policyBase: number, context: QuoteContext): number {
  const firstInsurance = policyBase * FIRST_INSURANCE_SURCHARGE;
  const loyalty =
    context.customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD
      ? policyBase * LOYALTY_DISCOUNT
      : ZERO;
  const followUp = context.contractIndex > ZERO ? policyBase * FOLLOW_UP_DISCOUNT : ZERO;
  return firstInsurance - loyalty - followUp;
}

/** Total insurance sum of a policy, unaffected by premium modifiers. */
export function insuranceSum(items: Item[]): number {
  return sum(items.map((item) => insuranceValue(item.type)));
}

export function quote(items: Item[], context: QuoteContext): QuoteResult {
  const premiums = basePremiums(items);
  const policyBase = sum(premiums);
  const surcharges = sum(items.map((item, index) => itemSurcharge(item, premiums[index])));
  const total = policyBase + surcharges + policyAdjustment(policyBase, context) + PROCESSING_FEE;
  return { premium: Math.ceil(total) };
}
