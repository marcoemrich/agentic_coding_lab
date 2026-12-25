import { basePremium, countAlike, groupPremium, type Item } from "./tariff.js";

const PERCENT = 100;
const FIRST_INSURANCE_PERCENT = 10;
const PROCESSING_FEE = 5;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;

function percentOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT;
}

function isHighlyEnchanted(item: Item): boolean {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
}

function riskSurcharge(item: Item, itemBase: number): number {
  const curse = item.cursed ? CURSE_PERCENT : 0;
  const enchantment = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_PERCENT : 0;
  return percentOf(itemBase, curse + enchantment);
}

// A surcharged member of a block is assessed on its share of the block premium.
function totalRiskSurcharge(items: Item[]): number {
  const counts = countAlike(items);
  return items.reduce((sum, item) => {
    const count = counts.get(item.type)!;
    return sum + riskSurcharge(item, groupPremium(item.type, count) / count);
  }, 0);
}

// Policy-wide modifiers apply to the sum of all item base premiums.
function policyModifier(base: number, { yearsWithMHPCO, isFollowUpContract }: CustomerHistory): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = isFollowUpContract ? FOLLOW_UP_PERCENT : 0;
  return percentOf(base, FIRST_INSURANCE_PERCENT - loyalty - followUp);
}

export interface CustomerHistory {
  yearsWithMHPCO: number;
  isFollowUpContract: boolean;
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const base = basePremium(items);
  // Rounded in the MHPCO's favor; only the final premium is rounded.
  return Math.ceil(base + totalRiskSurcharge(items) + policyModifier(base, history) + PROCESSING_FEE);
}
