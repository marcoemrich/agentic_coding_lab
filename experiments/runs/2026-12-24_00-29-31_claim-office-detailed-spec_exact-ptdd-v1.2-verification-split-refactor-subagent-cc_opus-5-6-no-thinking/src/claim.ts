import { assignDamages } from "./damage-assignment.js";
import { drawOnCap, type Policy, type PolicyPayout } from "./policy.js";
import { reimbursement } from "./reimbursement.js";
import type { Damage, Item } from "./scenario.js";

function assertNoNegativeAmounts(damages: Damage[]): void {
  const negativeDamage = damages.find(({ amount }) => amount < 0);
  if (negativeDamage) {
    throw new Error(`damage amount ${negativeDamage.amount} is negative`);
  }
}

function totalReimbursement(damages: Damage[], insuredItems: Item[]): number {
  return assignDamages(damages, insuredItems).reduce(
    (total, { damage, item }) => total + reimbursement(damage, item),
    0,
  );
}

function roundPayoutInOfficeFavor(payout: number): number {
  return Math.floor(payout);
}

// The cap is always a whole amount, so rounding before drawing on it still rounds only the final payout.
export function settleClaim(damages: Damage[], policy: Policy): PolicyPayout {
  assertNoNegativeAmounts(damages);
  const claimedReimbursement = totalReimbursement(damages, policy.insuredItems);
  return drawOnCap(policy, roundPayoutInOfficeFavor(claimedReimbursement));
}
