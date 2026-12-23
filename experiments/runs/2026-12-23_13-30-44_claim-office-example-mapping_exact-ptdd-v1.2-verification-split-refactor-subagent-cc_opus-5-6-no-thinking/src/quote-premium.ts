import type { Item } from "./item.js";
import { itemRiskSurcharge } from "./item-risk-surcharge.js";
import { roundPremiumInOfficeFavor } from "./office-favor-rounding.js";
import { policyBasePremium } from "./policy-base-premium.js";
import { policyWideModifiers, type CustomerHistory } from "./policy-wide-modifiers.js";

const PROCESSING_FEE = 5;

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const basePremium = policyBasePremium(items);
  const riskSurcharges = items.reduce((sum, item) => sum + itemRiskSurcharge(item), 0);
  return roundPremiumInOfficeFavor(
    basePremium + riskSurcharges + policyWideModifiers(basePremium, history) + PROCESSING_FEE,
  );
}
