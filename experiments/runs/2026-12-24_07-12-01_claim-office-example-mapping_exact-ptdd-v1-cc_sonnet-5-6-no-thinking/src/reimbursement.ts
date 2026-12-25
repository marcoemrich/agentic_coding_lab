import type { Item } from "./item.js";

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

function reimbursableAmount(amount: number, item: Item): number {
  const isReduced = (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL;
  return isReduced ? amount * REDUCED_REIMBURSEMENT_RATE : amount;
}

export function reimbursementFor(amount: number, item: Item): number {
  return Math.max(reimbursableAmount(amount, item) - DEDUCTIBLE, 0);
}
