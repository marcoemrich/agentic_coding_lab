import { BLOCK_SIZE, priceOf } from './priceList.js';
import type { ContractTerms, Item } from './types.js';

const PERCENT = 100;
const CURSE_SURCHARGE = 50;
const HIGH_ENCHANTMENT_SURCHARGE = 30;
const HIGH_ENCHANTMENT_THRESHOLD = 5;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_YEARS = 2;
const FIRST_INSURANCE_SURCHARGE = 10;
const FOLLOW_UP_DISCOUNT = 15;
const PROCESSING_FEE = 5;

/**
 * Modifiers are summed as whole percentages, so amounts stay exact integers
 * (hundredths of G) until the single final rounding.
 */
export function quotePremium(items: Item[], terms: ContractTerms): number {
  const surcharges = items.reduce(
    (sum, item) => sum + itemBasePremium(item, items) * itemPercentage(item),
    0,
  );
  const policyModifiers = basePremium(items) * policyPercentage(terms);
  return Math.ceil((basePremium(items) * PERCENT + surcharges + policyModifiers) / PERCENT) + PROCESSING_FEE;
}

function itemPercentage({ cursed = false, enchantment = 0 }: Item): number {
  return (
    (cursed ? CURSE_SURCHARGE : 0) +
    (enchantment >= HIGH_ENCHANTMENT_THRESHOLD ? HIGH_ENCHANTMENT_SURCHARGE : 0)
  );
}

function policyPercentage({ yearsWithMHPCO, isFollowUp }: ContractTerms): number {
  return (
    FIRST_INSURANCE_SURCHARGE -
    (yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0) -
    (isFollowUp ? FOLLOW_UP_DISCOUNT : 0)
  );
}

export function basePremium(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemBasePremium(item, items), 0);
}

/** Components in a building block each carry an equal share of the block premium. */
function itemBasePremium(item: Item, items: Item[]): number {
  const price = priceOf(item.type);
  const alike = items.filter((other) => other.type === item.type).length;
  return price.blockPremium !== undefined && alike === BLOCK_SIZE
    ? price.blockPremium / BLOCK_SIZE
    : price.basePremium;
}
