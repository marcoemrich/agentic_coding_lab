import { policyBasePremium } from "./base-premium";
import { policyModifiers } from "./policy-modifiers";
import { itemRiskSurcharges } from "./risk-surcharge";
import { roundPremiumInFavorOfMHPCO } from "./rounding";
import type { Customer, Item } from "./scenario";

const PROCESSING_FEE = 5;

export function quotePremium(items: Item[], customer: Customer, isFollowUpContract: boolean): number {
  const basePremium = policyBasePremium(items);
  const modifiers = policyModifiers(basePremium, customer, isFollowUpContract);
  return roundPremiumInFavorOfMHPCO(basePremium + itemRiskSurcharges(items) + modifiers + PROCESSING_FEE);
}
