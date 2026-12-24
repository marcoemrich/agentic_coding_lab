import { damagedItem } from "./damage-assignment";
import { drawFromRemainingCap, type Policy } from "./policy";
import { reimbursement } from "./reimbursement";
import type { ClaimResult, Damage, Item } from "./scenario";

function totalReimbursement(insuredItems: Item[], damages: Damage[]): number {
  return damages.reduce(
    (sum, damage, index) =>
      sum + reimbursement(damage.amount, damagedItem(insuredItems, damages, index)),
    0,
  );
}

function roundPayoutInFavorOfMhpco(payout: number): number {
  return Math.floor(payout);
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const payout = drawFromRemainingCap(
    policy,
    roundPayoutInFavorOfMhpco(totalReimbursement(policy.insuredItems, damages)),
  );
  return { payout, remainingCap: policy.remainingCap };
}
