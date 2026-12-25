import type { Item } from "./item.js";
import { basePremiumOf, policyBasePremium } from "./price-list.js";
import { roundPremium } from "./rounding.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_PERCENT = 10;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;
const WHOLE_PERCENT = 100;

const percentOf = (percent: number, amount: number): number => (amount * percent) / WHOLE_PERCENT;

const isHighlyEnchanted = (item: Item): boolean =>
  (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;

function itemSurcharge(item: Item): number {
  const cursePercent = item.cursed ? CURSE_PERCENT : 0;
  const enchantmentPercent = isHighlyEnchanted(item) ? HIGH_ENCHANTMENT_PERCENT : 0;
  return percentOf(cursePercent + enchantmentPercent, basePremiumOf(item.type));
}

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

const isLongStanding = (history: CustomerHistory): boolean =>
  history.yearsWithMHPCO >= LOYALTY_YEARS;

function policyModifiers(policyBase: number, history: CustomerHistory): number {
  const firstInsurance = percentOf(FIRST_INSURANCE_PERCENT, policyBase);
  const loyalty = isLongStanding(history) ? percentOf(LOYALTY_PERCENT, policyBase) : 0;
  const followUp = history.previousContracts > 0 ? percentOf(FOLLOW_UP_PERCENT, policyBase) : 0;
  return firstInsurance - loyalty - followUp;
}

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const base = policyBasePremium(items.map((item) => item.type));
  const itemSurcharges = items.reduce((sum, item) => sum + itemSurcharge(item), 0);
  const modifiers = itemSurcharges + policyModifiers(base, history);
  return roundPremium(base + modifiers + PROCESSING_FEE);
}
