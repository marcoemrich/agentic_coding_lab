import { rejectNegativeAmounts } from "./damage-amount.js";
import { matchDamagesToInsuredItems, type CoveredDamage, type Damage } from "./damage-coverage.js";
import { damageReimbursement } from "./damage-reimbursement.js";
import type { Item } from "./item.js";
import { roundPayoutInOfficeFavor } from "./office-favor-rounding.js";

const DEDUCTIBLE = 100;

export function claimPayout(insuredItems: Item[], damages: Damage[]): number {
  rejectNegativeAmounts(damages);
  const coveredDamages = matchDamagesToInsuredItems(insuredItems, damages);
  return roundPayoutInOfficeFavor(
    coveredDamages.reduce((sum, damage) => sum + damagePayout(damage), 0),
  );
}

function damagePayout({ item, amount }: CoveredDamage): number {
  return lessDeductible(damageReimbursement(amount, item.enchantment ?? 0));
}

function lessDeductible(reimbursement: number): number {
  return Math.max(0, reimbursement - DEDUCTIBLE);
}
