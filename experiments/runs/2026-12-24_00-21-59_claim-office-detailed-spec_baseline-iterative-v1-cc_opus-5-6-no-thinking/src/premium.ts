import { termsFor } from './catalog';
import type { Item } from './scenario';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;

const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_YEARS = 2;

// Percentages stay whole numbers so that sums are exact until the final rounding.
const PERCENT = 100;
const CURSED_PERCENT = 50;
const HIGH_ENCHANTMENT_PERCENT = 30;
const LOYALTY_PERCENT = 20;
const FIRST_INSURANCE_PERCENT = 10;
const FOLLOW_UP_PERCENT = 15;

export interface CustomerHistory {
  yearsWithMHPCO: number;
  hasEarlierQuote: boolean;
}

function groupPremium(type: string, count: number): number {
  const { basePremium, isComponent } = termsFor(type);
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].reduce((sum, [type, count]) => sum + groupPremium(type, count), 0);
}

function itemSurchargePercent({ cursed, enchantment }: Item): number {
  const curse = cursed ? CURSED_PERCENT : 0;
  const isHighlyEnchanted = enchantment !== undefined && enchantment >= HIGH_ENCHANTMENT_LEVEL;
  return curse + (isHighlyEnchanted ? HIGH_ENCHANTMENT_PERCENT : 0);
}

function policyModifierPercent({ yearsWithMHPCO, hasEarlierQuote }: CustomerHistory): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = hasEarlierQuote ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}

export function computePremium(items: Item[], history: CustomerHistory): number {
  const policyHundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(history));
  const surchargeHundredths = items.reduce(
    (sum, item) => sum + termsFor(item.type).basePremium * itemSurchargePercent(item),
    0,
  );
  return Math.ceil((policyHundredths + surchargeHundredths) / PERCENT) + PROCESSING_FEE;
}
