import { Item, priceOf } from "./catalog";

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

// All rates are whole percentages so that the arithmetic stays exact.
const PERCENT = 100;
const CURSED_SURCHARGE = 50;
const ENCHANTMENT_SURCHARGE = 30;
const HIGH_ENCHANTMENT = 5;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 10;
const FOLLOW_UP_DISCOUNT = 15;
const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

/** Total saving from offering each full set of alike components as a block. */
function blockSaving(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  let saving = 0;
  for (const [type, count] of counts) {
    const { isComponent, basePremium } = priceOf(type);
    if (isComponent) {
      saving += Math.floor(count / BLOCK_SIZE) * (BLOCK_SIZE * basePremium - BLOCK_PREMIUM);
    }
  }
  return saving;
}

function riskRate(item: Item): number {
  const cursed = item.cursed ? CURSED_SURCHARGE : 0;
  const enchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_SURCHARGE : 0;
  return cursed + enchanted;
}

function policyRate({ yearsWithMHPCO, previousContracts }: CustomerHistory): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0;
  const contract = previousContracts === 0 ? FIRST_INSURANCE_SURCHARGE : -FOLLOW_UP_DISCOUNT;
  return contract - loyalty;
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  // Both values are in hundredths of a G.
  const risk = items.reduce((sum, item) => sum + priceOf(item.type).basePremium * riskRate(item), 0);
  const base = items.reduce((sum, item) => sum + priceOf(item.type).basePremium, 0);
  const subtotal = (base - blockSaving(items)) * PERCENT + risk;
  const adjusted = subtotal * (PERCENT + policyRate(history));
  // Round up: in the MHPCO's favor.
  return Math.ceil(adjusted / (PERCENT * PERCENT)) + PROCESSING_FEE;
}
