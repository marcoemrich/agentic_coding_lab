import { priceOf } from './price-list';
import type { Item } from './types';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

// Modifiers are whole percentages so that sums stay exact until the final rounding.
const FULL_PERCENT = 100;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;

const PROCESSING_FEE = 5;

export interface ContractContext {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

export function quotePremium(items: Item[], context: ContractContext): number {
  const base = basePremium(items);
  const itemSurcharges = items.reduce(
    (sum, item) => sum + priceOf(item.type).basePremium * itemPercent(item),
    0,
  );
  const hundredths = base * (FULL_PERCENT + policyPercent(context)) + itemSurcharges;
  return Math.ceil(hundredths / FULL_PERCENT) + PROCESSING_FEE;
}

export function basePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);

  let total = 0;
  for (const [type, count] of counts) total += groupPremium(type, count);
  return total;
}

function groupPremium(type: string, count: number): number {
  const price = priceOf(type);
  const isBlock = price.isComponent && count === BLOCK_SIZE;
  return isBlock ? BLOCK_PREMIUM : count * price.basePremium;
}

function itemPercent({ cursed = false, enchantment = 0 }: Item): number {
  const curse = cursed ? CURSE_PERCENT : 0;
  const highEnchantment = enchantment >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_PERCENT : 0;
  return curse + highEnchantment;
}

function policyPercent({ yearsWithMHPCO, isFollowUp }: ContractContext): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}
