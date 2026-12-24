import { lookUpItemType, type Item } from './catalog.js';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_FROM_LEVEL = 5;
const LOYALTY_PERCENT = 20;
const LOYAL_FROM_YEARS = 2;
const FIRST_INSURANCE_PERCENT = 10;
const FOLLOW_UP_PERCENT = 15;
const PROCESSING_FEE = 5;
const FULL_PERCENT = 100;

export interface CustomerStanding {
  yearsWithMHPCO: number;
  hasEarlierQuote: boolean;
}

export function calculatePremium(items: Item[], standing: CustomerStanding): number {
  // Work in hundredths of a G so that all percentages stay exact integers.
  const hundredths =
    policyBasePremium(items) * (FULL_PERCENT + policyPercent(standing)) +
    items.reduce((sum, item) => sum + itemSurchargeHundredths(item), 0);
  return Math.ceil(hundredths / FULL_PERCENT) + PROCESSING_FEE;
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);

  let total = 0;
  for (const [type, count] of counts) {
    const { basePremium, isComponent } = lookUpItemType(type);
    total += isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
  }
  return total;
}

function itemSurchargeHundredths(item: Item): number {
  let percent = 0;
  if (item.cursed) percent += CURSED_PERCENT;
  if ((item.enchantment ?? 0) >= ENCHANTED_FROM_LEVEL) percent += ENCHANTED_PERCENT;
  return lookUpItemType(item.type).basePremium * percent;
}

function policyPercent({ yearsWithMHPCO, hasEarlierQuote }: CustomerStanding): number {
  let percent = FIRST_INSURANCE_PERCENT;
  if (yearsWithMHPCO >= LOYAL_FROM_YEARS) percent -= LOYALTY_PERCENT;
  if (hasEarlierQuote) percent -= FOLLOW_UP_PERCENT;
  return percent;
}
