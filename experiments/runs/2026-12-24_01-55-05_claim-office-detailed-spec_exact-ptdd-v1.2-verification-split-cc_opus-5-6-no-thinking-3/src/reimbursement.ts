import type { Item } from "./item.js";
import { percentOf } from "./percentage.js";

const DEDUCTIBLE = 100;
const HALF_REIMBURSED_ENCHANTMENT = 8;
const HALF_PERCENT = 50;
const FULL_PERCENT = 100;

export function reimbursement(item: Item, amount: number): number {
  return Math.max(0, percentOf(amount, reimbursedPercent(item)) - DEDUCTIBLE);
}

// Dragon material needs no clause of its own: it is fully reimbursed like any
// other item, and the 50 % clause takes precedence over it.
function reimbursedPercent(item: Item): number {
  return (item.enchantment ?? 0) >= HALF_REIMBURSED_ENCHANTMENT ? HALF_PERCENT : FULL_PERCENT;
}
