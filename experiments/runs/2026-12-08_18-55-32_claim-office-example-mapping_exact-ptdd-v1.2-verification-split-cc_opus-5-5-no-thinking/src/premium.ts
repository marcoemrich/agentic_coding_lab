import type { Customer } from "./customer.js";
import type { Item } from "./item.js";
import { itemBasePremium, policyBasePremium } from "./price-list.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_SURCHARGE = 0.1;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 0.2;
const FOLLOW_UP_DISCOUNT = 0.15;
const CURSE_SURCHARGE = 0.5;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_SURCHARGE = 0.3;

function riskSurcharge(item: Item): number {
  const curse = item.cursed ? CURSE_SURCHARGE : 0;
  const highEnchantment = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL ? HIGH_ENCHANTMENT_SURCHARGE : 0;
  return itemBasePremium(item) * (curse + highEnchantment);
}

export interface CustomerHistory extends Customer {
  isFollowUpContract: boolean;
}

function policyModifierRate(customer: CustomerHistory): number {
  const loyalty = customer.yearsWithMHPCO >= LOYALTY_YEARS ? -LOYALTY_DISCOUNT : 0;
  const followUp = customer.isFollowUpContract ? -FOLLOW_UP_DISCOUNT : 0;
  return FIRST_INSURANCE_SURCHARGE + loyalty + followUp;
}

export function quotePremium(items: Item[], customer: CustomerHistory): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurcharge(item), 0);
  const policyModifiers = basePremium * policyModifierRate(customer);
  return Math.ceil(basePremium + riskSurcharges + policyModifiers + PROCESSING_FEE);
}
