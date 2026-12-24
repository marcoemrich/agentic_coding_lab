import { lookUpItemType, type Item } from './catalog.js';

export interface CustomerHistory {
  yearsWithMHPCO: number;
  hasEarlierQuote: boolean;
}

const PERCENT = 100;
const PROCESSING_FEE = 5;
const BLOCK_SIZE = 3;
const BLOCK_PREMIUM = 60;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT = 5;
const ENCHANTMENT_PERCENT = 30;
const INITIAL_ASSESSMENT_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;

function policyBasePremium(items: Item[]): number {
  const counts = new Map<string, number>();
  for (const { type } of items) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  let total = 0;
  for (const [type, count] of counts) {
    const { basePremium, isComponent } = lookUpItemType(type);
    total += isComponent && count === BLOCK_SIZE ? BLOCK_PREMIUM : count * basePremium;
  }
  return total;
}

function itemSurchargePercent(item: Item): number {
  const curse = item.cursed ? CURSE_PERCENT : 0;
  const enchantment = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? ENCHANTMENT_PERCENT : 0;
  return curse + enchantment;
}

function policyModifierPercent(customer: CustomerHistory): number {
  const loyalty = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = customer.hasEarlierQuote ? FOLLOW_UP_PERCENT : 0;
  return INITIAL_ASSESSMENT_PERCENT - loyalty - followUp;
}

export function calculatePremium(items: Item[], customer: CustomerHistory): number {
  // Amounts are summed in hundredths of a G so that fractions stay exact.
  const policyHundredths = policyBasePremium(items) * (PERCENT + policyModifierPercent(customer));
  const surchargeHundredths = items.reduce(
    (sum, item) => sum + lookUpItemType(item.type).basePremium * itemSurchargePercent(item),
    0,
  );
  return Math.ceil((policyHundredths + surchargeHundredths) / PERCENT) + PROCESSING_FEE;
}
