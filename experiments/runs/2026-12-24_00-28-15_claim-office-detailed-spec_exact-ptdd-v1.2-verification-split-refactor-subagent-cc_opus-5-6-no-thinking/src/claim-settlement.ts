import { rejectNegativeDamageAmounts } from "./damage-amount";
import { matchDamagesToInsuredItems, type MatchedDamage } from "./damage-matching";
import { drawOnRemainingCap, type Policy } from "./policy";
import { reimbursementFor } from "./reimbursement";
import { roundPayoutInFavorOfMHPCO } from "./rounding";
import type { ClaimResult, Damage } from "./scenario";

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeDamageAmounts(damages);
  const matchedDamages = matchDamagesToInsuredItems(policy.insuredItems, damages);
  const claimedPayout = roundPayoutInFavorOfMHPCO(totalReimbursement(matchedDamages));
  const payout = drawOnRemainingCap(policy, claimedPayout);
  return { payout, remainingCap: policy.remainingCap };
}

function totalReimbursement(matchedDamages: MatchedDamage[]): number {
  return matchedDamages.reduce((sum, { damage, damagedItem }) => sum + reimbursementFor(damage, damagedItem), 0);
}
