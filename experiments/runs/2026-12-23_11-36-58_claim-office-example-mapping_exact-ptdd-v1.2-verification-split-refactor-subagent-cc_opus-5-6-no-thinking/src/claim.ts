import { requireCoveredItem } from "./coverage.js";
import { requireNonNegativeAmount, type Damage } from "./damage.js";
import { lessDeductible } from "./deductible.js";
import type { Item } from "./item.js";
import type { Policy } from "./policy.js";
import { reimbursedAmount } from "./reimbursement.js";
import { roundPayoutInMhpcoFavor } from "./rounding.js";

export interface Settlement {
  payout: number;
  remainingCap: number;
}

function calculateExactPayout(insuredItems: Item[], damages: Damage[]): number {
  return damages.reduce((sum, damage, index) => {
    const coveredItem = requireCoveredItem(insuredItems, damages, index);
    return sum + lessDeductible(reimbursedAmount(damage.amount, coveredItem));
  }, 0);
}

function desiredPayout(insuredItems: Item[], damages: Damage[]): number {
  return roundPayoutInMhpcoFavor(calculateExactPayout(insuredItems, damages));
}

export function settleClaim({ insuredItems, remainingCap }: Policy, damages: Damage[]): Settlement {
  damages.forEach(requireNonNegativeAmount);
  const payout = Math.min(desiredPayout(insuredItems, damages), remainingCap);
  return { payout, remainingCap: remainingCap - payout };
}
