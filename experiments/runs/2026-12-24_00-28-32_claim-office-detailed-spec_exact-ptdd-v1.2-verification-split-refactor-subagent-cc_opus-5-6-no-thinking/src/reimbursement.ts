import { hasEnchantmentOfAtLeast } from "./enchantment";
import { percentageOf } from "./percentage";
import type { Item } from "./scenario";

const DEDUCTIBLE = 100;
const PARTIALLY_REIMBURSED_ENCHANTMENT_LEVEL = 8;
const PARTIAL_REIMBURSEMENT_PERCENT = 50;

function rejectNegativeDamageAmount(amount: number): void {
  if (amount < 0) {
    throw new Error(`Negative damage amount: ${amount}`);
  }
}

function reimbursableAmount(amount: number, item: Item): number {
  return hasEnchantmentOfAtLeast(item, PARTIALLY_REIMBURSED_ENCHANTMENT_LEVEL)
    ? percentageOf(amount, PARTIAL_REIMBURSEMENT_PERCENT)
    : amount;
}

function subtractDeductible(amount: number): number {
  return Math.max(0, amount - DEDUCTIBLE);
}

export function reimbursement(amount: number, item: Item): number {
  rejectNegativeDamageAmount(amount);
  return subtractDeductible(reimbursableAmount(amount, item));
}
