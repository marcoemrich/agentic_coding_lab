import { listPremium, policyBasePremium } from "./price-list";

interface RatedItem {
  type: string;
  enchantment?: number;
  cursed?: boolean;
}

const CURSE_PERCENT = 50;
const HIGH_ENCHANTMENT_LEVEL = 5;
const HIGH_ENCHANTMENT_PERCENT = 30;
const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;
const PERCENT = 100;
const PROCESSING_FEE = 5;

export interface CustomerStanding {
  yearsWithMHPCO: number;
  hasEarlierContract: boolean;
}

export function calculatePremium(items: RatedItem[], customer: CustomerStanding): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInMhpcoFavor(
    basePremium +
      itemSpecificModifiers(items) +
      policyWideModifiers(basePremium, customer) +
      PROCESSING_FEE,
  );
}

function itemSpecificModifiers(items: RatedItem[]): number {
  return curseSurcharge(items) + highEnchantmentSurcharge(items);
}

function policyWideModifiers(basePremium: number, customer: CustomerStanding): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, customer.yearsWithMHPCO) -
    followUpDiscount(basePremium, customer.hasEarlierContract)
  );
}

function roundPremiumInMhpcoFavor(premium: number): number {
  return Math.ceil(premium);
}

function curseSurcharge(items: RatedItem[]): number {
  return percentOf(listPremium(items.filter((item) => item.cursed)), CURSE_PERCENT);
}

function highEnchantmentSurcharge(items: RatedItem[]): number {
  const highlyEnchanted = items.filter((item) => (item.enchantment ?? 0) >= HIGH_ENCHANTMENT_LEVEL);
  return percentOf(listPremium(highlyEnchanted), HIGH_ENCHANTMENT_PERCENT);
}

function firstInsuranceSurcharge(basePremium: number): number {
  return percentOf(basePremium, FIRST_INSURANCE_PERCENT);
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  return yearsWithMHPCO >= LOYALTY_YEARS ? percentOf(basePremium, LOYALTY_PERCENT) : 0;
}

function followUpDiscount(basePremium: number, hasEarlierContract: boolean): number {
  return hasEarlierContract ? percentOf(basePremium, FOLLOW_UP_PERCENT) : 0;
}

function percentOf(amount: number, percent: number): number {
  return (amount * percent) / PERCENT;
}
