import { CATALOG, type Item, type ItemType } from "./catalog.js";

export interface CustomerStanding {
  yearsWithMHPCO: number;
  hasEarlierQuote: boolean;
}

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

// Percentages are kept as whole numbers so that sums stay exact until the
// final rounding.
const WHOLE = 100;
const CURSED_SURCHARGE = 50;
const ENCHANTMENT_SURCHARGE = 30;
const ENCHANTMENT_SURCHARGE_LEVEL = 5;
const FIRST_INSURANCE_SURCHARGE = 10;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_DISCOUNT = 15;

const PROCESSING_FEE = 5;

function groupBasePremium(type: ItemType, count: number): number {
  const { basePremium, isComponent } = CATALOG[type];
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<ItemType, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return [...counts].reduce((sum, [type, count]) => sum + groupBasePremium(type, count), 0);
}

function itemSurchargePercent({ cursed = false, enchantment }: Item): number {
  const isHighlyEnchanted =
    enchantment !== undefined && enchantment >= ENCHANTMENT_SURCHARGE_LEVEL;
  return (cursed ? CURSED_SURCHARGE : 0) + (isHighlyEnchanted ? ENCHANTMENT_SURCHARGE : 0);
}

function policyModifierPercent({ yearsWithMHPCO, hasEarlierQuote }: CustomerStanding): number {
  return (
    FIRST_INSURANCE_SURCHARGE -
    (yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0) -
    (hasEarlierQuote ? FOLLOW_UP_DISCOUNT : 0)
  );
}

export function calculatePremium(items: Item[], standing: CustomerStanding): number {
  const policyHundredths = policyBasePremium(items) * (WHOLE + policyModifierPercent(standing));
  // A component inside a block is still surcharged on its own base premium.
  const surchargeHundredths = items.reduce(
    (sum, item) => sum + CATALOG[item.type].basePremium * itemSurchargePercent(item),
    0,
  );
  return Math.ceil((policyHundredths + surchargeHundredths) / WHOLE) + PROCESSING_FEE;
}
