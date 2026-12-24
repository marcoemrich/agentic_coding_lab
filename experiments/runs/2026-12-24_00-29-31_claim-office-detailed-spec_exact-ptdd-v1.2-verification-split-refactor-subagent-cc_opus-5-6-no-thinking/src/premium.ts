import { individualBasePremium, policyBasePremium } from "./base-premium.js";
import type { Customer, Item } from "./scenario.js";

const PROCESSING_FEE = 5;
const CURSED_PERCENT = 50;
const RISKY_ENCHANTMENT_LEVEL = 5;
const RISKY_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;
const PERCENT_BASE = 100;

function percentOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT_BASE;
}

function cursedSurcharge(item: Item): number {
  return item.cursed ? percentOf(individualBasePremium(item), CURSED_PERCENT) : 0;
}

function hasRiskyEnchantment({ enchantment = 0 }: Item): boolean {
  return enchantment >= RISKY_ENCHANTMENT_LEVEL;
}

function enchantmentSurcharge(item: Item): number {
  return hasRiskyEnchantment(item)
    ? percentOf(individualBasePremium(item), RISKY_ENCHANTMENT_PERCENT)
    : 0;
}

function riskSurcharge(item: Item): number {
  return cursedSurcharge(item) + enchantmentSurcharge(item);
}

function totalRiskSurcharge(items: Item[]): number {
  return items.reduce((total, item) => total + riskSurcharge(item), 0);
}

function firstInsuranceSurcharge(basePremium: number): number {
  return percentOf(basePremium, FIRST_INSURANCE_PERCENT);
}

function loyaltyDiscount(basePremium: number, customer: Customer): number {
  return customer.yearsWithMHPCO >= LOYALTY_YEARS ? percentOf(basePremium, LOYALTY_PERCENT) : 0;
}

function followUpDiscount(basePremium: number, isFollowUp: boolean): number {
  return isFollowUp ? percentOf(basePremium, FOLLOW_UP_PERCENT) : 0;
}

function policyWideModifiers(basePremium: number, customer: Customer, isFollowUp: boolean): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, customer) -
    followUpDiscount(basePremium, isFollowUp)
  );
}

function roundPremiumInOfficeFavor(premium: number): number {
  return Math.ceil(premium);
}

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInOfficeFavor(
    basePremium +
      totalRiskSurcharge(items) +
      policyWideModifiers(basePremium, customer, isFollowUp) +
      PROCESSING_FEE,
  );
}
