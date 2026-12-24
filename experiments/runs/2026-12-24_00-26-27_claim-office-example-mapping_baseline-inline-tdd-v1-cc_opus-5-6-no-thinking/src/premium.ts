import { priceOf } from './price-list.js';

const BLOCK_SIZE = 3;
const PROCESSING_FEE = 5;
const HIGH_ENCHANTMENT = 5;
const LOYALTY_YEARS = 2;

// Rates are whole percentages so that sums stay exact until the final rounding.
const PERCENT = 100;
const CURSED_SURCHARGE = 50;
const HIGH_ENCHANTMENT_SURCHARGE = 30;
const FIRST_INSURANCE_SURCHARGE = 10;
const LOYALTY_DISCOUNT = 20;
const FOLLOW_UP_DISCOUNT = 15;

export interface Item {
  readonly type: string;
  readonly material?: string;
  readonly enchantment?: number;
  readonly cursed?: boolean;
}

export interface CustomerStanding {
  readonly yearsWithMHPCO: number;
  readonly isFollowUp: boolean;
}

export function quotePremium(items: readonly Item[], standing: CustomerStanding): number {
  const base = basePremium(items);
  const surcharges = items.reduce(
    (sum, item) => sum + priceOf(item.type).basePremium * itemRate(item),
    0,
  );
  const hundredths = base * (PERCENT + policyRate(standing)) + surcharges;
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}

function itemRate({ cursed = false, enchantment = 0 }: Item): number {
  return (cursed ? CURSED_SURCHARGE : 0)
    + (enchantment >= HIGH_ENCHANTMENT ? HIGH_ENCHANTMENT_SURCHARGE : 0);
}

function policyRate({ yearsWithMHPCO, isFollowUp }: CustomerStanding): number {
  return FIRST_INSURANCE_SURCHARGE
    - (yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0)
    - (isFollowUp ? FOLLOW_UP_DISCOUNT : 0);
}

export function basePremium(items: readonly Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return [...counts].reduce((sum, [type, count]) => sum + groupPremium(type, count), 0);
}

function groupPremium(type: string, count: number): number {
  const price = priceOf(type);
  if (count === BLOCK_SIZE && price.blockPremium !== undefined) {
    return price.blockPremium;
  }
  return count * price.basePremium;
}
