import { CATALOG, type Item, type ItemType } from "./catalog.js";

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_FROM_LEVEL = 5;

const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_FROM_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;

const PROCESSING_FEE = 5;
const HUNDRED_PERCENT = 100;

export interface QuoteContext {
  readonly yearsWithMHPCO: number;
  readonly isFollowUp: boolean;
}

function basePremiumOfGroup(type: ItemType, count: number): number {
  const { basePremium, isComponent } = CATALOG[type];
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
}

function policyBasePremium(items: readonly Item[]): number {
  const counts = new Map<ItemType, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return [...counts].reduce((sum, [type, count]) => sum + basePremiumOfGroup(type, count), 0);
}

function itemSurchargePercent({ cursed = false, enchantment = 0 }: Item): number {
  return (
    (cursed ? CURSED_PERCENT : 0) +
    (enchantment >= ENCHANTED_FROM_LEVEL ? ENCHANTED_PERCENT : 0)
  );
}

function policyPercent({ yearsWithMHPCO, isFollowUp }: QuoteContext): number {
  return (
    HUNDRED_PERCENT +
    FIRST_INSURANCE_PERCENT -
    (yearsWithMHPCO >= LOYALTY_FROM_YEARS ? LOYALTY_PERCENT : 0) -
    (isFollowUp ? FOLLOW_UP_PERCENT : 0)
  );
}

export function calculatePremium(items: readonly Item[], context: QuoteContext): number {
  // Summed in hundredths of a G, so that the arithmetic stays exact until the final rounding.
  const surcharges = items.reduce(
    (sum, item) => sum + CATALOG[item.type].basePremium * itemSurchargePercent(item),
    0,
  );
  const hundredths = policyBasePremium(items) * policyPercent(context) + surcharges;
  return Math.ceil(hundredths / HUNDRED_PERCENT) + PROCESSING_FEE;
}
