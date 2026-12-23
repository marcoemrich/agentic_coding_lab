import { percentOf, sumOf } from "./amounts.js";
import { drawFromCap, type Policy } from "./policy.js";
import type { Item } from "./price-list.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const HALF_REIMBURSEMENT_THRESHOLD = 8;
const HALF_REIMBURSEMENT_PERCENT = 50;
const FULL_REIMBURSEMENT_PERCENT = 100;

/**
 * The high-enchantment clause wins over the dragon-material clause. Dragon material
 * is otherwise fully reimbursed, which is also the standard reimbursement.
 */
function reimbursablePercent(item: Item): number {
  return (item.enchantment ?? 0) >= HALF_REIMBURSEMENT_THRESHOLD
    ? HALF_REIMBURSEMENT_PERCENT
    : FULL_REIMBURSEMENT_PERCENT;
}

/** The deductible applies once per damaged item. */
function reimbursement(damage: Damage, item: Item): number {
  const reimbursable = percentOf(damage.amount, reimbursablePercent(item));
  return Math.max(0, reimbursable - DEDUCTIBLE);
}

/** Payouts are rounded in the MHPCO's favor: down. */
function roundPayout(amount: number): number {
  return Math.floor(amount);
}

/** Each damage refers to the next insured item of its type that this incident has not yet damaged. */
function takeDamagedItem(undamagedItems: Item[], damage: Damage): Item {
  const index = undamagedItems.findIndex((item) => item.type === damage.itemType);
  if (index < 0) {
    throw new Error(`Damaged item is not covered by the policy: ${damage.itemType}`);
  }
  const [item] = undamagedItems.splice(index, 1);
  return item;
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const invalid = damages.find((damage) => damage.amount < 0);
  if (invalid) {
    throw new Error(`Damage amount must not be negative: ${invalid.amount}`);
  }
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeAmounts(damages);
  const undamagedItems = [...policy.items];
  const reimbursed = sumOf(damages, (damage) =>
    reimbursement(damage, takeDamagedItem(undamagedItems, damage)),
  );
  const payout = drawFromCap(policy, roundPayout(reimbursed));
  return { payout, remainingCap: policy.remainingCap };
}
