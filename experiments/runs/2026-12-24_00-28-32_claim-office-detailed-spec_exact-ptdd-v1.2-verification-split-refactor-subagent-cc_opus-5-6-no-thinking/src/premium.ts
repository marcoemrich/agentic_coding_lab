import { totalItemSurcharges } from "./item-surcharges";
import { percentageOf } from "./percentage";
import { policyBasePremium } from "./policy-base-premium";
import type { Customer, Item } from "./scenario";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;

function firstInsuranceSurcharge(basePremium: number): number {
  return percentageOf(basePremium, FIRST_INSURANCE_SURCHARGE_PERCENT);
}

function loyaltyDiscount(basePremium: number, customer: Customer): number {
  return customer.yearsWithMHPCO >= LOYALTY_YEARS
    ? percentageOf(basePremium, LOYALTY_DISCOUNT_PERCENT)
    : 0;
}

function followUpDiscount(basePremium: number, isFollowUp: boolean): number {
  return isFollowUp ? percentageOf(basePremium, FOLLOW_UP_DISCOUNT_PERCENT) : 0;
}

function policyWideModifiers(
  basePremium: number,
  customer: Customer,
  isFollowUp: boolean,
): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, customer) -
    followUpDiscount(basePremium, isFollowUp)
  );
}

function roundPremiumInFavorOfMhpco(premium: number): number {
  return Math.ceil(premium);
}

export function quotePremium(items: Item[], customer: Customer, isFollowUp: boolean): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInFavorOfMhpco(
    basePremium +
      totalItemSurcharges(items) +
      policyWideModifiers(basePremium, customer, isFollowUp) +
      PROCESSING_FEE,
  );
}
