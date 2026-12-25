import type { AssignedDamage } from "./damage-assignment.js";
import { reimbursementBeforeDeductible } from "./reimbursement.js";
import { roundPayoutInFavorOfMHPCO } from "./rounding.js";

const DEDUCTIBLE = 100;

function afterDeductible(reimbursement: number): number {
  return Math.max(0, reimbursement - DEDUCTIBLE);
}

function damagePayout({ amount, damagedItem }: AssignedDamage): number {
  return afterDeductible(reimbursementBeforeDeductible(amount, damagedItem));
}

export function desiredPayout(assignedDamages: AssignedDamage[]): number {
  return roundPayoutInFavorOfMHPCO(
    assignedDamages.reduce((sum, assignedDamage) => sum + damagePayout(assignedDamage), 0),
  );
}
