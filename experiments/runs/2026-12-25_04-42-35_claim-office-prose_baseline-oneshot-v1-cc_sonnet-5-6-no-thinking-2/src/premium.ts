import { Item, tariffFor } from './catalog.js';

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

const CURSED_SURCHARGE = 50;
const ENCHANTED_SURCHARGE = 30;
const ENCHANTED_FROM = 5;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_FROM_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 10;
const FOLLOW_UP_DISCOUNT = 15;
const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PERCENT = 100;

function riskSurcharge(item: Item): number {
  const cursed = item.cursed ? CURSED_SURCHARGE : 0;
  const enchanted = (item.enchantment ?? 0) >= ENCHANTED_FROM ? ENCHANTED_SURCHARGE : 0;
  return cursed + enchanted;
}

/**
 * Base premium of each item, in the order given. Every full block of alike
 * components shares the block price; leftovers pay the single price.
 */
function basePremiums(items: Item[]): number[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const tariff = tariffFor(item.type);
    if (!tariff.isComponent) return tariff.basePremium;
    const position = seen.get(item.type) ?? 0;
    seen.set(item.type, position + 1);
    const total = items.filter((other) => other.type === item.type).length;
    const inBlock = position < total - (total % BLOCK_SIZE);
    return inBlock ? BLOCK_PREMIUM / BLOCK_SIZE : tariff.basePremium;
  });
}

/** Sum of item premiums including risk surcharges, in hundredths of G. */
function itemSubtotal(items: Item[]): number {
  // Least risky first, so that any leftover (full price) is the riskiest one.
  const sorted = [...items].sort((a, b) => riskSurcharge(a) - riskSurcharge(b));
  const bases = basePremiums(sorted);
  return sorted.reduce((sum, item, i) => sum + bases[i] * (PERCENT + riskSurcharge(item)), 0);
}

function contractModifier(history: CustomerHistory): number {
  const loyalty = history.yearsWithMHPCO >= LOYALTY_FROM_YEARS ? -LOYALTY_DISCOUNT : 0;
  const sequence = history.previousContracts === 0 ? FIRST_INSURANCE_SURCHARGE : -FOLLOW_UP_DISCOUNT;
  return loyalty + sequence;
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  // Integer arithmetic throughout, so rounding up never trips over float noise.
  const scaled = itemSubtotal(items) * (PERCENT + contractModifier(history));
  return Math.ceil(scaled / (PERCENT * PERCENT)) + PROCESSING_FEE;
}
