import { assignDamagesInListedOrder, type Damage } from "./damage-assignment.js";
import { desiredPayout } from "./desired-payout.js";
import { payOutWithinCap, type Policy } from "./policy.js";

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find(({ amount }) => amount < 0);
  if (negative) {
    throw new Error(`Damage amount must not be negative: ${negative.amount}`);
  }
}

export function settleClaim(damages: Damage[], policy: Policy): ClaimResult {
  rejectNegativeAmounts(damages);
  const assignedDamages = assignDamagesInListedOrder(damages, policy.insuredItems);
  const payout = payOutWithinCap(policy, desiredPayout(assignedDamages));
  return { payout, remainingCap: policy.remainingCap };
}
