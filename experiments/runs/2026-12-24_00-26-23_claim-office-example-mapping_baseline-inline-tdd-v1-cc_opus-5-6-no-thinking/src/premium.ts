import { lookUp, type Item } from './catalog';

const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function groupPremium(type: string, count: number): number {
  const entry = lookUp(type);
  const isBlock = entry.isComponent && count === BLOCK_SIZE;
  return isBlock ? BLOCK_PREMIUM : count * entry.basePremium;
}

export function basePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].reduce((sum, [type, count]) => sum + groupPremium(type, count), 0);
}

export interface ContractTerms {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

const PERCENT = 100;
const CURSE_SURCHARGE = 50;
const HIGH_ENCHANTMENT_SURCHARGE = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;
const FIRST_INSURANCE_SURCHARGE = 10;
const LOYALTY_DISCOUNT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_DISCOUNT = 15;
const PROCESSING_FEE = 5;

function itemSurchargePercent({ cursed = false, enchantment = 0 }: Item): number {
  return (cursed ? CURSE_SURCHARGE : 0)
    + (enchantment >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_SURCHARGE : 0);
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: ContractTerms): number {
  return FIRST_INSURANCE_SURCHARGE
    - (yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0)
    - (isFollowUp ? FOLLOW_UP_DISCOUNT : 0);
}

export function quotePremium(items: Item[], terms: ContractTerms): number {
  // Summed in hundredths of a G so the arithmetic stays exact until the final rounding.
  // Item surcharges use the item's list premium, even for a component inside a block.
  const base = basePremium(items);
  const surcharges = items.reduce(
    (sum, item) => sum + lookUp(item.type).basePremium * itemSurchargePercent(item), 0);
  const hundredths = base * (PERCENT + policyModifierPercent(terms)) + surcharges;
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}
