import { priceOf } from './priceList';

export interface Item {
  readonly type: string;
  readonly material?: string;
  readonly enchantment?: number;
  readonly cursed?: boolean;
}

export interface ContractTerms {
  readonly yearsWithMHPCO: number;
  readonly isFollowUp: boolean;
}

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

const HIGH_ENCHANTMENT = 5;
const LOYALTY_YEARS = 2;
const PROCESSING_FEE = 5;

const PERCENT = 100;
const CURSE_SURCHARGE = 50;
const ENCHANTMENT_SURCHARGE = 30;
const FIRST_INSURANCE_SURCHARGE = 10;
const LOYALTY_DISCOUNT = 20;
const FOLLOW_UP_DISCOUNT = 15;

export function basePremium(items: readonly Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].reduce((sum, [type, count]) => sum + groupPremium(type, count), 0);
}

function groupPremium(type: string, count: number): number {
  const price = priceOf(type);
  return price.isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * price.basePremium;
}

/** Sums whole hundredths of G, so that only the final rounding loses precision. */
export function quotePremium(items: readonly Item[], terms: ContractTerms): number {
  const base = basePremium(items);
  const surcharges = items.reduce(
    (sum, item) => sum + priceOf(item.type).basePremium * itemSurchargePercent(item),
    0,
  );
  const hundredths = base * (PERCENT + policyModifierPercent(terms)) + surcharges;
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}

function itemSurchargePercent({ cursed = false, enchantment = 0 }: Item): number {
  return (cursed ? CURSE_SURCHARGE : 0) + (enchantment >= HIGH_ENCHANTMENT ? ENCHANTMENT_SURCHARGE : 0);
}

/** Every quoted item counts as a first insurance, whatever the customer's history. */
function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: ContractTerms): number {
  return (
    FIRST_INSURANCE_SURCHARGE -
    (yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0) -
    (isFollowUp ? FOLLOW_UP_DISCOUNT : 0)
  );
}
