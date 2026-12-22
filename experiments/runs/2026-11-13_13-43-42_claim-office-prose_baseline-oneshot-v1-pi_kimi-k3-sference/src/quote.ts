import { Customer, Item } from './types.js';
import { roundUp } from './rounding.js';

interface PriceEntry {
  insuranceValue: number;
  basePremium: number;
}

const PRICE_LIST: Record<string, PriceEntry> = {
  sword: { insuranceValue: 1000, basePremium: 100 },
  amulet: { insuranceValue: 600, basePremium: 60 },
  staff: { insuranceValue: 800, basePremium: 80 },
  potion: { insuranceValue: 400, basePremium: 40 },
};

const COMPONENT_INSURANCE_VALUE = 250;
const COMPONENT_BASE_PREMIUM = 25;
const COMPONENT_BLOCK_SIZE = 3;
const COMPONENT_BLOCK_BASE_PREMIUM = 60;

const CURSED_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const LOYALTY_DISCOUNT = 0.2;
const LOYALTY_YEARS_THRESHOLD = 2;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const REPEAT_CONTRACT_DISCOUNT = 0.15;
const PROCESSING_FEE = 5;

function isComponent(itemType: string): boolean {
  return !(itemType in PRICE_LIST);
}

export interface QuoteComputation {
  premium: number;
  insuranceSum: number;
}

function computeBase(items: Item[]): { basePremium: number; insuranceSum: number } {
  let basePremium = 0;
  let insuranceSum = 0;

  // Main items keep their individual pricing.
  for (const item of items.filter((i) => !isComponent(i.type))) {
    const entry = PRICE_LIST[item.type];
    basePremium += entry.basePremium;
    insuranceSum += entry.insuranceValue;
  }

  // Components of the same kind are bundled into building blocks of 3
  // (60 per block instead of 3 x 25); the remainder is priced singly.
  const componentCounts = new Map<string, number>();
  for (const item of items.filter((i) => isComponent(i.type))) {
    componentCounts.set(item.type, (componentCounts.get(item.type) ?? 0) + 1);
  }
  for (const count of componentCounts.values()) {
    const blocks = Math.floor(count / COMPONENT_BLOCK_SIZE);
    const singles = count % COMPONENT_BLOCK_SIZE;
    basePremium += blocks * COMPONENT_BLOCK_BASE_PREMIUM + singles * COMPONENT_BASE_PREMIUM;
    insuranceSum += count * COMPONENT_INSURANCE_VALUE;
  }

  return { basePremium, insuranceSum };
}

// Risk surcharges for cursed / highly enchanted items.
function applyRiskSurcharges(premium: number, basePremium: number, items: Item[]): number {
  let result = premium;
  if (items.some((i) => i.cursed === true)) {
    result += basePremium * CURSED_SURCHARGE;
  }
  if (items.some((i) => (i.enchantment ?? 0) >= HIGH_ENCHANTMENT_THRESHOLD)) {
    result += basePremium * HIGH_ENCHANTMENT_SURCHARGE;
  }
  return result;
}

// Loyalty discount and contract sequence modifier (the latter are
// mutually exclusive: the first insurance surcharges, later ones discount).
function applyCustomerModifiers(premium: number, customer: Customer, contractIndex: number): number {
  let result = premium;
  if (customer.yearsWithMHPCO >= LOYALTY_YEARS_THRESHOLD) {
    result *= 1 - LOYALTY_DISCOUNT;
  }
  result *= contractIndex === 0 ? 1 + FIRST_INSURANCE_SURCHARGE : 1 - REPEAT_CONTRACT_DISCOUNT;
  return result;
}

export function computeQuote(
  items: Item[],
  customer: Customer,
  contractIndex: number,
): QuoteComputation {
  const { basePremium, insuranceSum } = computeBase(items);
  let premium = applyRiskSurcharges(basePremium, basePremium, items);
  premium = applyCustomerModifiers(premium, customer, contractIndex);
  // Processing fee, then round up in the office's favor.
  premium += PROCESSING_FEE;
  return { premium: roundUp(premium), insuranceSum };
}
