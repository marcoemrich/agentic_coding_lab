import type { Item } from "./item.js";
import { percentOf } from "./percent.js";
import { basePremiumForAlike } from "./price-list.js";

const CURSE_SURCHARGE = 50;
const HIGH_ENCHANTMENT = 5;
const HIGH_ENCHANTMENT_SURCHARGE = 30;
const FIRST_INSURANCE_SURCHARGE = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT = 20;
const FOLLOW_UP_DISCOUNT = 15;
const PROCESSING_FEE = 5;

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

function basePremiumOf(items: Item[]): number {
  const types = [...new Set(items.map((item) => item.type))];
  return types.reduce((sum, type) => sum + basePremiumForAlike(type, countOf(type, items)), 0);
}

function countOf(type: string, items: Item[]): number {
  return items.filter((item) => item.type === type).length;
}

function riskSurchargeOf(item: Item): number {
  const curse = item.cursed ? CURSE_SURCHARGE : 0;
  const enchantment = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT ? HIGH_ENCHANTMENT_SURCHARGE : 0;
  return percentOf(basePremiumForAlike(item.type, 1), curse + enchantment);
}

function policyWideModifier({ yearsWithMHPCO, previousContracts }: CustomerHistory): number {
  const loyalty = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT : 0;
  const followUp = previousContracts > 0 ? FOLLOW_UP_DISCOUNT : 0;
  return FIRST_INSURANCE_SURCHARGE - loyalty - followUp;
}

export function premiumOf(items: Item[], history: CustomerHistory): number {
  const basePremium = basePremiumOf(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurchargeOf(item), 0);
  const policyWide = percentOf(basePremium, policyWideModifier(history));
  return Math.ceil(basePremium + riskSurcharges + policyWide + PROCESSING_FEE);
}
