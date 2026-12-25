import { payOut, type Policy } from "./policy.js";
import type { Item } from "./item.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Settlement {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_SHARE = 0.5;

function roundPayoutInOfficesFavor(amount: number): number {
  return Math.floor(amount);
}

function reimbursement({ enchantment = 0 }: Item, amount: number): number {
  const isReduced = enchantment >= REDUCED_REIMBURSEMENT_LEVEL;
  const reimbursed = isReduced ? amount * REDUCED_REIMBURSEMENT_SHARE : amount;
  return Math.max(0, reimbursed - DEDUCTIBLE);
}

function takeCoveredItem(undamaged: Item[], itemType: string): Item {
  const index = undamaged.findIndex(({ type }) => type === itemType);
  if (index < 0) {
    throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
  }
  return undamaged.splice(index, 1)[0];
}

function assertValidAmount({ itemType, amount }: Damage): void {
  if (amount < 0) {
    throw new Error(`Damage amount must not be negative: ${itemType} ${amount}`);
  }
}

export function settleClaim(policy: Policy, damages: Damage[]): Settlement {
  damages.forEach(assertValidAmount);
  const undamaged = [...policy.items];
  const reimbursed = damages.reduce(
    (sum, { itemType, amount }) => sum + reimbursement(takeCoveredItem(undamaged, itemType), amount),
    0,
  );
  const payout = payOut(policy, roundPayoutInOfficesFavor(reimbursed));
  return { payout, remainingCap: policy.remainingCap };
}
