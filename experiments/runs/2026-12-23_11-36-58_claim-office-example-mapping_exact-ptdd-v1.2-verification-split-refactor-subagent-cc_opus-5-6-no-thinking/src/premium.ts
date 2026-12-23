import { policyBasePremium } from "./base-premium.js";
import type { Customer } from "./customer.js";
import type { Item } from "./item.js";
import { policyWideAdjustment } from "./policy-modifiers.js";
import { policyRiskSurcharge } from "./risk-surcharge.js";
import { roundPremiumInMhpcoFavor } from "./rounding.js";

const PROCESSING_FEE = 5;

function calculateExactPremium(items: Item[], customer: Customer, previousContracts: number): number {
  const basePremium = policyBasePremium(items);
  return (
    basePremium +
    policyRiskSurcharge(items) +
    policyWideAdjustment(basePremium, customer, previousContracts) +
    PROCESSING_FEE
  );
}

export function quotePremium(items: Item[], customer: Customer, previousContracts: number): number {
  return roundPremiumInMhpcoFavor(calculateExactPremium(items, customer, previousContracts));
}
