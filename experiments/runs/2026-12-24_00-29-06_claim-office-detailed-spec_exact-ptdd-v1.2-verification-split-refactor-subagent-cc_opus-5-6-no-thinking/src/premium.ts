import { policyBasePremium } from "./base-premium.js";
import { BASE_PREMIUMS } from "./items.js";
import { percentOf } from "./percentage.js";
import type { Customer, Item } from "./scenario.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LOYALTY_DISCOUNT_PERCENT = 20;
const LOYALTY_MIN_YEARS = 2;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const CURSED_SURCHARGE_PERCENT = 50;
const ENCHANTMENT_SURCHARGE_PERCENT = 30;
const ENCHANTMENT_SURCHARGE_MIN_LEVEL = 5;

export function quotePremium(items: Item[], customer: Customer, isFollowUpContract: boolean): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInOfficeFavor(
    basePremium +
      riskSurcharges(items) +
      policyWideModifiers(basePremium, customer, isFollowUpContract) +
      PROCESSING_FEE,
  );
}

function policyWideModifiers(
  basePremium: number,
  customer: Customer,
  isFollowUpContract: boolean,
): number {
  const firstInsuranceSurcharge = percentOf(basePremium, FIRST_INSURANCE_SURCHARGE_PERCENT);
  const loyaltyDiscount = isLoyalCustomer(customer)
    ? percentOf(basePremium, LOYALTY_DISCOUNT_PERCENT)
    : 0;
  const followUpDiscount = isFollowUpContract
    ? percentOf(basePremium, FOLLOW_UP_DISCOUNT_PERCENT)
    : 0;
  return firstInsuranceSurcharge - loyaltyDiscount - followUpDiscount;
}

function isLoyalCustomer(customer: Customer): boolean {
  return customer.yearsWithMHPCO >= LOYALTY_MIN_YEARS;
}

function riskSurcharges(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemRiskSurcharge(item), 0);
}

function itemRiskSurcharge(item: Item): number {
  const basePremium = BASE_PREMIUMS[item.type];
  const cursedSurcharge = item.cursed ? percentOf(basePremium, CURSED_SURCHARGE_PERCENT) : 0;
  const enchantmentSurcharge = isEnchantmentRisk(item)
    ? percentOf(basePremium, ENCHANTMENT_SURCHARGE_PERCENT)
    : 0;
  return cursedSurcharge + enchantmentSurcharge;
}

function isEnchantmentRisk(item: Item): boolean {
  return item.enchantment !== undefined && item.enchantment >= ENCHANTMENT_SURCHARGE_MIN_LEVEL;
}

function roundPremiumInOfficeFavor(premium: number): number {
  return Math.ceil(premium);
}
