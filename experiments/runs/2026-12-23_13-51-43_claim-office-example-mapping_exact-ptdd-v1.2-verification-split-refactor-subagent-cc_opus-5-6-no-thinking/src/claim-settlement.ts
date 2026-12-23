import { matchDamagesToInsuredItems } from "./damage-coverage.js";
import { reimbursement, type Damage } from "./damage-reimbursement.js";
import { deductFromCap, limitToRemainingCap, type Policy } from "./policy.js";

export interface ClaimSettlement {
  payout: number;
  policyAfterClaim: Policy;
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimSettlement {
  const desiredPayout = roundPayoutInOfficeFavor(totalReimbursement(policy, damages));
  const payout = limitToRemainingCap(policy, desiredPayout);
  return { payout, policyAfterClaim: deductFromCap(policy, payout) };
}

function totalReimbursement(policy: Policy, damages: Damage[]): number {
  return matchDamagesToInsuredItems(policy, damages).reduce(
    (sum, { damage, damagedItem }) => sum + reimbursement(damage, damagedItem),
    0,
  );
}

function roundPayoutInOfficeFavor(payout: number): number {
  return Math.floor(payout);
}
