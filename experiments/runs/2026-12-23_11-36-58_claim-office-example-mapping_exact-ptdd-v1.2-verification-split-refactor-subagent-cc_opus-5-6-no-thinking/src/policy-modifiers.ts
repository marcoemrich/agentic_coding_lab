import type { Customer } from "./customer.js";
import { percentOf } from "./percent.js";

const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LOYALTY_DISCOUNT_PERCENT = 20;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;
const LONG_STANDING_YEARS = 2;

function isLongStanding(customer: Customer): boolean {
  return customer.yearsWithMHPCO >= LONG_STANDING_YEARS;
}

function isFollowUpContract(previousContracts: number): boolean {
  return previousContracts > 0;
}

export function policyWideAdjustment(basePremium: number, customer: Customer, previousContracts: number): number {
  const loyaltyPercent = isLongStanding(customer) ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpPercent = isFollowUpContract(previousContracts) ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return percentOf(basePremium, FIRST_INSURANCE_SURCHARGE_PERCENT - loyaltyPercent - followUpPercent);
}
