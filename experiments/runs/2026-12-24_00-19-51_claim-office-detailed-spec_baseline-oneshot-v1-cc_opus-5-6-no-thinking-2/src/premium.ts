import { lookUpItemType } from "./catalog";
import type { Item } from "./scenario";

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_MIN_LEVEL = 5;

const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_MIN_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;

const PROCESSING_FEE = 5;
const PERCENT = 100;

export interface CustomerHistory {
  years: number;
  hasEarlierQuote: boolean;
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

function itemSurchargePercent({ cursed, enchantment }: Item): number {
  const isEnchanted = enchantment !== undefined && enchantment >= ENCHANTED_MIN_LEVEL;
  return (cursed ? CURSED_PERCENT : 0) + (isEnchanted ? ENCHANTED_PERCENT : 0);
}

function policyModifierPercent({ years, hasEarlierQuote }: CustomerHistory): number {
  const loyalty = years >= LOYALTY_MIN_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = hasEarlierQuote ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}

export function calculatePremium(items: Item[], history: CustomerHistory): number {
  // Summed in hundredths of a G so that everything before rounding is exact.
  let hundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(history));
  for (const item of items) {
    // A component in a block is still surcharged on its individual base premium.
    hundredths += lookUpItemType(item.type).basePremium * itemSurchargePercent(item);
  }
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}
