import type { Item } from "./item.js";
import { insuranceValueOf } from "./price-list.js";
import { reimbursementFor } from "./reimbursement.js";
import { roundPayout } from "./rounding.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const CAP_FACTOR = 2;

export interface Policy {
  items: Item[];
  remainingCap: number;
}

function policyCap(items: Item[]): number {
  const insuranceSum = items.reduce((sum, item) => sum + insuranceValueOf(item.type), 0);
  return CAP_FACTOR * insuranceSum;
}

export const openPolicy = (items: Item[]): Policy => ({ items, remainingCap: policyCap(items) });

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find((damage) => damage.amount < 0);
  if (negative) throw new Error(`Negative damage amount: ${negative.amount}`);
}

function matchDamagedItems(damages: Damage[], items: Item[]) {
  const unclaimed = [...items];
  return damages.map((damage) => {
    const index = unclaimed.findIndex((insured) => insured.type === damage.itemType);
    if (index < 0) throw new Error(`Damaged item not covered by the policy: ${damage.itemType}`);
    const [item] = unclaimed.splice(index, 1);
    return { amount: damage.amount, item };
  });
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeAmounts(damages);
  const total = matchDamagedItems(damages, policy.items).reduce(
    (sum, { amount, item }) => sum + reimbursementFor(amount, item),
    0,
  );
  const payout = Math.min(roundPayout(total), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
