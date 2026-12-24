import { specOf } from './catalogue.js';
import type { Item } from './types.js';

const PERCENT = 100;

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;

const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_FROM_LEVEL = 5;

const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_FROM_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;

export interface QuoteContext {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

function policyBasePremium(items: readonly Item[]): number {
  const countByType = new Map<string, number>();
  for (const { type } of items) countByType.set(type, (countByType.get(type) ?? 0) + 1);

  let total = 0;
  for (const [type, count] of countByType) {
    const { basePremium, isComponent } = specOf(type);
    total += isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
  }
  return total;
}

function itemSurchargePercent(item: Item): number {
  const cursed = item.cursed ? CURSED_PERCENT : 0;
  const enchanted = (item.enchantment ?? 0) >= ENCHANTED_FROM_LEVEL ? ENCHANTED_PERCENT : 0;
  return cursed + enchanted;
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: QuoteContext): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_FROM_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}

export function calculatePremium(items: readonly Item[], context: QuoteContext): number {
  // Summed in hundredths of a G, so everything stays an exact integer until the final rounding.
  let hundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(context));
  for (const item of items) {
    // A component inside a building block is still surcharged on its individual base premium.
    hundredths += specOf(item.type).basePremium * itemSurchargePercent(item);
  }
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}
