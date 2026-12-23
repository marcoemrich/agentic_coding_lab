import { percentOf } from "./percentage.js";

const REDUCED_REIMBURSEMENT_ENCHANTMENT = 8;
const REDUCED_REIMBURSEMENT_PERCENT = 50;

export function damageReimbursement(amount: number, enchantment: number): number {
  return isReimbursedAtReducedRate(enchantment)
    ? percentOf(amount, REDUCED_REIMBURSEMENT_PERCENT)
    : amount;
}

function isReimbursedAtReducedRate(enchantment: number): boolean {
  return enchantment >= REDUCED_REIMBURSEMENT_ENCHANTMENT;
}
