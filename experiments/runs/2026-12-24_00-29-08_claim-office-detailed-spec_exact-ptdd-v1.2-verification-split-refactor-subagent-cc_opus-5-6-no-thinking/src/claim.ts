import { sum } from "./amounts.js";
import { matchDamagesToItems } from "./damage-matching.js";
import type { Damage } from "./damage.js";
import type { Item } from "./item.js";
import type { Policy } from "./policy.js";
import { reimbursementFor } from "./reimbursement.js";
import { roundPayoutInOfficeFavor } from "./rounding.js";

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  return payOutOfCap(policy.remainingCap, totalReimbursement(policy.insuredItems, damages));
}

function totalReimbursement(insuredItems: Item[], damages: Damage[]): number {
  return sum(
    matchDamagesToItems(damages, insuredItems).map(({ damage, damagedItem }) =>
      reimbursementFor(damage, damagedItem),
    ),
  );
}

function payOutOfCap(cap: number, reimbursement: number): ClaimResult {
  const payout = roundPayoutInOfficeFavor(Math.min(reimbursement, cap));
  return { payout, remainingCap: cap - payout };
}
