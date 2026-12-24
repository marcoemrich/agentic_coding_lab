import { assignDamagesInListedOrder } from "./coverage.js";
import type { AssignedDamage } from "./coverage.js";
import { drawFromCap } from "./policy.js";
import type { Policy } from "./policy.js";
import { damageReimbursement } from "./reimbursement.js";
import type { ClaimResult, Damage } from "./scenario.js";

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  damages.forEach(assertNonNegativeAmount);
  const assignedDamages = assignDamagesInListedOrder(policy.coveredItems, damages);
  const reimbursement = totalReimbursement(assignedDamages);
  const payout = drawFromCap(policy, roundPayoutInOfficeFavor(reimbursement));
  return { payout, remainingCap: policy.remainingCap };
}

function assertNonNegativeAmount(damage: Damage): void {
  if (damage.amount < 0) {
    throw new Error(`Negative damage amount: ${damage.amount}`);
  }
}

function roundPayoutInOfficeFavor(payout: number): number {
  return Math.floor(payout);
}

function totalReimbursement(assignedDamages: AssignedDamage[]): number {
  return assignedDamages.reduce(
    (sum, { damage, damagedItem }) => sum + damageReimbursement(damage, damagedItem),
    0,
  );
}
