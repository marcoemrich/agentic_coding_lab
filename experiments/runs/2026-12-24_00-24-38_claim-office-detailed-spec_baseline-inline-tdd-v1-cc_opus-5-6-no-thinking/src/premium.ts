import { catalogEntry, countByType, type Item } from './catalog';

export interface CustomerStatus {
  yearsWithMHPCO: number;
  isFollowUp: boolean;
}

const PERCENT = 100;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_PERCENT = 20;
const LOYALTY_MIN_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;
const CURSED_PERCENT = 50;
const ENCHANTED_PERCENT = 30;
const ENCHANTED_MIN_LEVEL = 5;
const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;

function groupBasePremium(type: string, count: number): number {
  const { basePremium, isComponent } = catalogEntry(type);
  return isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
}

function policyBasePremium(items: Item[]): number {
  let total = 0;
  for (const [type, count] of countByType(items.map((item) => item.type))) {
    total += groupBasePremium(type, count);
  }
  return total;
}

function itemSurchargePercent({ cursed = false, enchantment = 0 }: Item): number {
  return (cursed ? CURSED_PERCENT : 0) + (enchantment >= ENCHANTED_MIN_LEVEL ? ENCHANTED_PERCENT : 0);
}

function policyModifierPercent({ yearsWithMHPCO, isFollowUp }: CustomerStatus): number {
  const loyaltyDiscount = yearsWithMHPCO >= LOYALTY_MIN_YEARS ? LOYALTY_PERCENT : 0;
  const followUpDiscount = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyaltyDiscount - followUpDiscount;
}

export function calculatePremium(items: Item[], customer: CustomerStatus): number {
  // Summed in hundredths of a G so that all intermediate amounts stay exact integers.
  let hundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(customer));
  for (const item of items) {
    hundredths += catalogEntry(item.type).basePremium * itemSurchargePercent(item);
  }
  return Math.ceil(hundredths / PERCENT) + PROCESSING_FEE;
}
