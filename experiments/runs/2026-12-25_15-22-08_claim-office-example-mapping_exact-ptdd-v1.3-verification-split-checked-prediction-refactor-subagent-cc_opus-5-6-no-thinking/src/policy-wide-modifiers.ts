import { percentOf } from "./percentage.js";

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_CONTRACT_PERCENT = 15;

function firstInsuranceSurcharge(basePremium: number): number {
  return percentOf(basePremium, FIRST_INSURANCE_PERCENT);
}

function isLongStandingCustomer(history: CustomerHistory): boolean {
  return history.yearsWithMHPCO >= LOYALTY_YEARS;
}

function isFollowUpContract(history: CustomerHistory): boolean {
  return history.previousContracts > 0;
}

function loyaltyDiscount(basePremium: number, history: CustomerHistory): number {
  return isLongStandingCustomer(history) ? percentOf(basePremium, LOYALTY_PERCENT) : 0;
}

function followUpContractDiscount(basePremium: number, history: CustomerHistory): number {
  return isFollowUpContract(history) ? percentOf(basePremium, FOLLOW_UP_CONTRACT_PERCENT) : 0;
}

export function policyWideModifiers(basePremium: number, history: CustomerHistory): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, history) -
    followUpContractDiscount(basePremium, history)
  );
}
