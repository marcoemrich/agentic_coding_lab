import { basePremiumWithBlocks } from "./building-blocks.js";
import type { Item } from "./items.js";
import { percentOf } from "./percent.js";
import { riskSurchargeOf } from "./risk-surcharge.js";

const PROCESSING_FEE = 5;
const FIRST_INSURANCE_SURCHARGE_PERCENT = 10;
const LOYALTY_DISCOUNT_PERCENT = 20;
const LOYALTY_YEARS = 2;
const FOLLOW_UP_DISCOUNT_PERCENT = 15;

export interface CustomerStanding {
  yearsWithMHPCO: number;
  hasEarlierContract: boolean;
}

export function quotePremium(items: Item[], standing: CustomerStanding): number {
  const policyBasePremium = basePremiumWithBlocks(items);
  const riskSurcharges = items.reduce((sum, item) => sum + riskSurchargeOf(item), 0);
  const policyWideModifiers = percentOf(policyWidePercent(standing), policyBasePremium);
  return Math.ceil(policyBasePremium + riskSurcharges + policyWideModifiers + PROCESSING_FEE);
}

function policyWidePercent({ yearsWithMHPCO, hasEarlierContract }: CustomerStanding): number {
  const loyaltyDiscount = yearsWithMHPCO >= LOYALTY_YEARS ? LOYALTY_DISCOUNT_PERCENT : 0;
  const followUpDiscount = hasEarlierContract ? FOLLOW_UP_DISCOUNT_PERCENT : 0;
  return FIRST_INSURANCE_SURCHARGE_PERCENT - loyaltyDiscount - followUpDiscount;
}
