import { policyBasePremium } from "./base-premium.js";
import { policyWideModifiers, type Customer } from "./policy-modifiers.js";
import type { Item } from "./price-list.js";
import { riskSurcharge } from "./risk-surcharge.js";

const PROCESSING_FEE = 5;

export function calculatePremium(
  items: Item[],
  customer: Customer,
  previousContracts: number,
): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInOfficeFavor(
    basePremium +
      itemRiskSurcharges(items) +
      policyWideModifiers(basePremium, customer, previousContracts) +
      PROCESSING_FEE,
  );
}

function itemRiskSurcharges(items: Item[]): number {
  return items.reduce((sum, item) => sum + riskSurcharge(item), 0);
}

function roundPremiumInOfficeFavor(premium: number): number {
  return Math.ceil(premium);
}
