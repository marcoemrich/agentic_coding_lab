import { policyBasePremium } from "./base-premium.js";
import type { Item } from "./item.js";
import { itemRiskSurcharges } from "./item-risk-surcharges.js";
import { type CustomerHistory, policyWideModifiers } from "./policy-wide-modifiers.js";
import { roundPremiumInFavorOfMHPCO } from "./rounding.js";

const PROCESSING_FEE = 5;

export function quotePremium(items: Item[], history: CustomerHistory): number {
  const basePremium = policyBasePremium(items);
  return roundPremiumInFavorOfMHPCO(
    basePremium +
      itemRiskSurcharges(items) +
      policyWideModifiers(basePremium, history) +
      PROCESSING_FEE,
  );
}
