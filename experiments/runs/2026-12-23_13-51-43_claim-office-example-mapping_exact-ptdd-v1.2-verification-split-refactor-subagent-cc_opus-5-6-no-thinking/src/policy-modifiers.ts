import { percentOf } from "./percentage.js";

const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LONG_STANDING_YEARS = 2;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;

export interface Customer {
  yearsWithMHPCO: number;
}

export function policyWideModifiers(
  basePremium: number,
  customer: Customer,
  previousContracts: number,
): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, customer) -
    followUpDiscount(basePremium, previousContracts)
  );
}

function firstInsuranceSurcharge(basePremium: number): number {
  return percentOf(basePremium, FIRST_INSURANCE_SURCHARGE_PERCENT);
}

function loyaltyDiscount(basePremium: number, customer: Customer): number {
  return isLongStanding(customer) ? percentOf(basePremium, LOYALTY_DISCOUNT_PERCENT) : 0;
}

function followUpDiscount(basePremium: number, previousContracts: number): number {
  return isFollowUpContract(previousContracts) ? percentOf(basePremium, FOLLOW_UP_DISCOUNT_PERCENT) : 0;
}

function isLongStanding(customer: Customer): boolean {
  return customer.yearsWithMHPCO >= LONG_STANDING_YEARS;
}

function isFollowUpContract(previousContracts: number): boolean {
  return previousContracts > 0;
}
