import type { Item } from "./item.js";
import { percentOf } from "./percent.js";
import type { Policy } from "./policy.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const HALF_REIMBURSEMENT_ENCHANTMENT = 8;
const HALF = 50;
const FULL = 100;

// Dragon material needs no clause of its own: it is reimbursed in full, as is
// any other item, and the high-enchantment clause wins when both apply.
function reimbursementRate({ enchantment = 0 }: Item): number {
  return enchantment >= HALF_REIMBURSEMENT_ENCHANTMENT ? HALF : FULL;
}

function reimbursementFor(item: Item, damageAmount: number): number {
  return Math.max(0, percentOf(damageAmount, reimbursementRate(item)) - DEDUCTIBLE);
}

function damagedItems({ insuredItems }: Policy, damages: Damage[]): Item[] {
  const undamaged = [...insuredItems];
  return damages.map(({ itemType }) => {
    const index = undamaged.findIndex((item) => item.type === itemType);
    if (index < 0) throw new Error(`Damaged item is not insured: ${itemType}`);
    return undamaged.splice(index, 1)[0];
  });
}

function rejectNegativeAmounts(damages: Damage[]): void {
  for (const { itemType, amount } of damages) {
    if (amount < 0) throw new Error(`Negative damage amount for ${itemType}: ${amount}`);
  }
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeAmounts(damages);
  const reimbursement = damagedItems(policy, damages).reduce(
    (sum, item, index) => sum + reimbursementFor(item, damages[index].amount),
    0,
  );
  const payout = Math.floor(Math.min(reimbursement, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
