import { percentOf, sum } from "./amounts.js";
import { policyBasePremium } from "./base-premium.js";
import { basePremiumOf } from "./item-catalogue.js";
import { isEnchantedAtLeast } from "./item.js";
import type { Item } from "./item.js";
import { roundPremiumInOfficeFavor } from "./rounding.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;
const CURSED_PERCENT = 50;
const RISKY_ENCHANTMENT_LEVEL = 5;
const RISKY_ENCHANTMENT_PERCENT = 30;

export interface CustomerHistory {
  yearsWithMHPCO: number;
  earlierQuotes: number;
}

export function calculatePremium(items: Item[], history: CustomerHistory): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInOfficeFavor(
    basePremium +
      sum(items.map(riskSurcharge)) +
      policyWideModifiers(basePremium, history) +
      PROCESSING_FEE,
  );
}

function policyWideModifiers(basePremium: number, history: CustomerHistory): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, history.yearsWithMHPCO) -
    followUpDiscount(basePremium, history.earlierQuotes)
  );
}

function firstInsuranceSurcharge(basePremium: number): number {
  return percentOf(basePremium, FIRST_INSURANCE_PERCENT);
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? percentOf(basePremium, LOYALTY_PERCENT) : 0;
}

function followUpDiscount(basePremium: number, earlierQuotes: number): number {
  return earlierQuotes > 0 ? percentOf(basePremium, FOLLOW_UP_PERCENT) : 0;
}

function riskSurcharge(item: Item): number {
  const cursedPercent = item.cursed ? CURSED_PERCENT : 0;
  const enchantmentPercent = hasRiskyEnchantment(item) ? RISKY_ENCHANTMENT_PERCENT : 0;
  return percentOf(basePremiumOf(item.type), cursedPercent + enchantmentPercent);
}

function hasRiskyEnchantment(item: Item): boolean {
  return isEnchantedAtLeast(item, RISKY_ENCHANTMENT_LEVEL);
}
