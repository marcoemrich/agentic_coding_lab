import { percentOf } from "./percentage.js";
import type { Item } from "./price-list.js";

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_ENCHANTMENT = 8;
const REDUCED_REIMBURSEMENT_PERCENT = 50;

export interface Damage {
  itemType: string;
  amount: number;
}

export function reimbursement(damage: Damage, damagedItem: Item): number {
  rejectInadmissibleAmount(damage);
  return Math.max(0, reimbursableAmount(damage, damagedItem) - DEDUCTIBLE);
}

function rejectInadmissibleAmount(damage: Damage): void {
  if (damage.amount < 0) {
    throw new Error(`Damage amount must not be negative: ${damage.amount}`);
  }
}

function reimbursableAmount(damage: Damage, damagedItem: Item): number {
  return isReimbursedAtReducedRate(damagedItem)
    ? percentOf(damage.amount, REDUCED_REIMBURSEMENT_PERCENT)
    : damage.amount;
}

function isReimbursedAtReducedRate(damagedItem: Item): boolean {
  return (damagedItem.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_ENCHANTMENT;
}
