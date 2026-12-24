import { CATALOGUE, hasEnchantmentOfAtLeast, type Item, type ItemType } from './items';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const PROCESSING_FEE = 5;

const LOYALTY_YEARS = 2;
const RISKY_ENCHANTMENT = 5;

const PERCENT = 100;
const CURSED_SURCHARGE = 50;
const ENCHANTMENT_SURCHARGE = 30;
const FIRST_INSURANCE_SURCHARGE = 10;
const LOYALTY_DISCOUNT = 20;
const FOLLOW_UP_DISCOUNT = 15;

export interface QuoteContext {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

function groupPremium(type: ItemType, count: number): number {
  const { basePremium, isComponent } = CATALOGUE[type];
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
}

function policyBasePremium(items: Item[]): number {
  const counts = new Map<ItemType, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return sum([...counts].map(([type, count]) => groupPremium(type, count)));
}

function itemSurchargePercent(item: Item): number {
  return (
    (item.cursed ? CURSED_SURCHARGE : 0) +
    (hasEnchantmentOfAtLeast(item, RISKY_ENCHANTMENT) ? ENCHANTMENT_SURCHARGE : 0)
  );
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: QuoteContext): number {
  return (
    FIRST_INSURANCE_SURCHARGE -
    (yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0) -
    (isFollowUp ? FOLLOW_UP_DISCOUNT : 0)
  );
}

export function calculatePremium(items: Item[], context: QuoteContext): number {
  // Summed in hundredths of a G so that the arithmetic stays exact until the final rounding.
  const hundredths =
    policyBasePremium(items) * (PERCENT + policyModifierPercent(context)) +
    sum(items.map((item) => CATALOGUE[item.type].basePremium * itemSurchargePercent(item)));
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}
