import { itemBasePremium, policyBasePremium } from "./base-premium.js";
import type { Item } from "./item.js";
import { percentOf } from "./percentage.js";

export interface Customer {
  yearsWithMHPCO: number;
}

const PROCESSING_FEE = 5;
const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;

export function quotePremium(items: Item[], customer: Customer, isFollowUpContract: boolean): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInFavorOfMHPCO(
    basePremium +
      itemSpecificModifiers(items) +
      policyWideModifiers(basePremium, customer, isFollowUpContract) +
      PROCESSING_FEE,
  );
}

function roundPremiumInFavorOfMHPCO(premium: number): number {
  return Math.ceil(premium);
}

function itemSpecificModifiers(items: Item[]): number {
  return items.reduce((sum, item) => sum + curseSurcharge(item) + highEnchantmentSurcharge(item), 0);
}

function curseSurcharge(item: Item): number {
  return item.cursed ? percentOf(itemBasePremium(item), CURSE_PERCENT) : 0;
}

function highEnchantmentSurcharge(item: Item): number {
  const isHighlyEnchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL;
  return isHighlyEnchanted ? percentOf(itemBasePremium(item), HIGH_ENCHANTMENT_PERCENT) : 0;
}

function policyWideModifiers(
  basePremium: number,
  customer: Customer,
  isFollowUpContract: boolean,
): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, customer) -
    followUpDiscount(basePremium, isFollowUpContract)
  );
}

function firstInsuranceSurcharge(basePremium: number): number {
  return percentOf(basePremium, FIRST_INSURANCE_PERCENT);
}

function loyaltyDiscount(basePremium: number, customer: Customer): number {
  return customer.yearsWithMHPCO >= LOYALTY_YEARS ? percentOf(basePremium, LOYALTY_PERCENT) : 0;
}

function followUpDiscount(basePremium: number, isFollowUpContract: boolean): number {
  return isFollowUpContract ? percentOf(basePremium, FOLLOW_UP_PERCENT) : 0;
}
