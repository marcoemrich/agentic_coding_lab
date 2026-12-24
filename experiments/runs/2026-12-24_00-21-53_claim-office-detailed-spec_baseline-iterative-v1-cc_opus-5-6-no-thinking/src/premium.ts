import { catalogEntry, type ItemType } from './catalog';
import type { Item } from './types';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

const PERCENT = 100;
const CURSED_SURCHARGE = 50;
const ENCHANTMENT_SURCHARGE = 30;
const ENCHANTMENT_SURCHARGE_LEVEL = 5;

const FIRST_INSURANCE_SURCHARGE = 10;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_DISCOUNT = 15;

const PROCESSING_FEE = 5;

export interface QuoteContext {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

function groupPremium(type: ItemType, count: number): number {
  const { basePremium, isComponent } = catalogEntry(type);
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<ItemType, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].reduce((sum, [type, count]) => sum + groupPremium(type, count), 0);
}

function itemSurchargePercent({ cursed, enchantment }: Item): number {
  const curse = cursed ? CURSED_SURCHARGE : 0;
  const isEnchanted = enchantment !== undefined && enchantment >= ENCHANTMENT_SURCHARGE_LEVEL;
  return curse + (isEnchanted ? ENCHANTMENT_SURCHARGE : 0);
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: QuoteContext): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_DISCOUNT : 0;
  return FIRST_INSURANCE_SURCHARGE - loyalty - followUp;
}

/**
 * Sums up in hundredths of a G, so that every intermediate amount is an exact
 * integer and rounding up cannot be triggered by floating-point noise.
 */
export function calculatePremium(items: Item[], context: QuoteContext): number {
  const policyHundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(context));
  // The surcharge refers to the item's own base premium, even within a block.
  const surchargeHundredths = items.reduce(
    (sum, item) => sum + catalogEntry(item.type).basePremium * itemSurchargePercent(item),
    0,
  );
  return Math.ceil((policyHundredths + surchargeHundredths) / PERCENT) + PROCESSING_FEE;
}
