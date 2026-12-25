import type { Item } from "./item.js";

const REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

function isReimbursedAtReducedRate(damagedItem: Item): boolean {
  return (damagedItem.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL;
}

export function reimbursementBeforeDeductible(damageAmount: number, damagedItem: Item): number {
  return isReimbursedAtReducedRate(damagedItem)
    ? damageAmount * REDUCED_REIMBURSEMENT_RATE
    : damageAmount;
}
