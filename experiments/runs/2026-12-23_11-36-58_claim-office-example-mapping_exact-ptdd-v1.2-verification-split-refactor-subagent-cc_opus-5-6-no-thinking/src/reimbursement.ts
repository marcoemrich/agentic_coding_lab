import { enchantmentLevel, type Item } from "./item.js";
import { percentOf } from "./percent.js";

const FULL_REIMBURSEMENT_PERCENT = 100;
const REDUCED_REIMBURSEMENT_PERCENT = 50;
const REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL = 8;

function reimbursementPercent(damagedItem: Item): number {
  return enchantmentLevel(damagedItem) >= REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL
    ? REDUCED_REIMBURSEMENT_PERCENT
    : FULL_REIMBURSEMENT_PERCENT;
}

export function reimbursedAmount(damageAmount: number, damagedItem: Item): number {
  return percentOf(damageAmount, reimbursementPercent(damagedItem));
}
