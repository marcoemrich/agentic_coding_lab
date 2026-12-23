import { percentOf } from "./percentage.js";

const FIRST_INSURANCE_PERCENT = 10;
const LOYALTY_THRESHOLD_YEARS = 2;
const LOYALTY_PERCENT = 20;
const FOLLOW_UP_PERCENT = 15;

export interface CustomerHistory {
  yearsWithMHPCO: number;
  previousContracts: number;
}

export function policyWideModifiers(basePremium: number, history: CustomerHistory): number {
  return (
    firstInsuranceSurcharge(basePremium) -
    loyaltyDiscount(basePremium, history.yearsWithMHPCO) -
    followUpDiscount(basePremium, history.previousContracts)
  );
}

function firstInsuranceSurcharge(basePremium: number): number {
  return percentOf(basePremium, FIRST_INSURANCE_PERCENT);
}

function loyaltyDiscount(basePremium: number, yearsWithMHPCO: number): number {
  return isLongStanding(yearsWithMHPCO) ? percentOf(basePremium, LOYALTY_PERCENT) : 0;
}

function isLongStanding(yearsWithMHPCO: number): boolean {
  return yearsWithMHPCO >= LOYALTY_THRESHOLD_YEARS;
}

function followUpDiscount(basePremium: number, previousContracts: number): number {
  return isFollowUpContract(previousContracts) ? percentOf(basePremium, FOLLOW_UP_PERCENT) : 0;
}

function isFollowUpContract(previousContracts: number): boolean {
  return previousContracts > 0;
}
