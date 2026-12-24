import type { Item } from "./catalogue";
import { payOut } from "./policy";
import type { Policy } from "./policy";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const HALF_REIMBURSED_ENCHANTMENT = 8;
const HALF = 0.5;

function reimbursedShare(item: Item): number {
  return (item.enchantment ?? 0) >= HALF_REIMBURSED_ENCHANTMENT ? HALF : 1;
}

function damagedItems(insured: Item[], damages: Damage[]): Item[] {
  const undamaged = [...insured];
  return damages.map((damage) => {
    const index = undamaged.findIndex((item) => item.type === damage.itemType);
    if (index < 0) {
      throw new Error(`Damage exceeds the policy's coverage: ${damage.itemType}`);
    }
    return undamaged.splice(index, 1)[0];
  });
}

function reimbursement(damage: Damage, item: Item): number {
  return Math.max(0, damage.amount * reimbursedShare(item) - DEDUCTIBLE);
}

function totalReimbursement(insured: Item[], damages: Damage[]): number {
  const items = damagedItems(insured, damages);
  return damages.reduce((sum, damage, index) => sum + reimbursement(damage, items[index]), 0);
}

function rejectNegativeAmounts(damages: Damage[]): void {
  if (damages.some((damage) => damage.amount < 0)) {
    throw new Error("Damage amounts must not be negative");
  }
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeAmounts(damages);
  const payout = payOut(policy, totalReimbursement(policy.insured, damages));
  return { payout, remainingCap: policy.remainingCap };
}
