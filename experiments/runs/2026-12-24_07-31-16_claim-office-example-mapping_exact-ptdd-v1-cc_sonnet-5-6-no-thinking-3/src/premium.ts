import type { Customer, Item } from "./item";
import { basePremiumOf, basePremiumOfItems } from "./price-list";
import { roundPremium } from "./rounding";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_PERCENT = 10;
const CURSE_PERCENT = 50;
const ENCHANTMENT_PERCENT = 30;
const HIGH_ENCHANTMENT_LEVEL = 5;
const LOYALTY_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_PERCENT = 15;
const PERCENT = 100;

function cursePercent(item: Item): number {
  return item.cursed ? CURSE_PERCENT : 0;
}

function enchantmentPercent(item: Item): number {
  return (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? ENCHANTMENT_PERCENT : 0;
}

function riskSurcharge(item: Item): number {
  return (basePremiumOf(item.type) * (cursePercent(item) + enchantmentPercent(item))) / PERCENT;
}

function policyModifierPercent(customer: Customer, isFollowUp: boolean): number {
  const loyalty = customer.yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_PERCENT : 0;
  const followUp = isFollowUp ? FOLLOW_UP_PERCENT : 0;
  return FIRST_INSURANCE_PERCENT - loyalty - followUp;
}

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const base = basePremiumOfItems(items.map((item) => item.type));
  const surcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const policyModifiers = (base * policyModifierPercent(customer, isFollowUp)) / PERCENT;
  return roundPremium(base + surcharges + policyModifiers + PROCESSING_FEE);
}
