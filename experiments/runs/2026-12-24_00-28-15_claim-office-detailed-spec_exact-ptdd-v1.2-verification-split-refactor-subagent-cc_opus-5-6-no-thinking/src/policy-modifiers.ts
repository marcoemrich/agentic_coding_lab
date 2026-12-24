import { percentOf } from "./percentage";
import type { Customer } from "./scenario";

const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LOYALTY_DISCOUNT_PERCENT = 20;
const LOYALTY_MIN_YEARS = 2;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;

export function policyModifiers(basePremium: number, customer: Customer, isFollowUpContract: boolean): number {
  return percentOf(basePremium, policyModifierPercent(customer, isFollowUpContract));
}

function policyModifierPercent({ yearsWithMHPCO }: Customer, isFollowUpContract: boolean): number {
  const loyaltyDiscountPercent = yearsWithMHPCO >= LOYALTY_MIN_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpDiscountPercent = isFollowUpContract ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_SURCHARGE_PERCENT - loyaltyDiscountPercent - followUpDiscountPercent;
}
