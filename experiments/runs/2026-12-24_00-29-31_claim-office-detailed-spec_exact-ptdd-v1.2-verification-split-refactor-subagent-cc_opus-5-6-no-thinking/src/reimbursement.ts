import type { Damage, Item } from "./scenario.js";

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

function hasReducedReimbursement(item: Item): boolean {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_ENCHANTMENT_LEVEL;
}

function amountUnderReimbursementClauses(amount: number, item: Item): number {
  return hasReducedReimbursement(item) ? amount * REDUCED_REIMBURSEMENT_RATE : amount;
}

// A damage below the deductible is not reimbursed; it never reduces the payout for other damages.
function amountAfterDeductible(amount: number): number {
  return Math.max(0, amount - DEDUCTIBLE);
}

export function reimbursement(damage: Damage, item: Item): number {
  return amountAfterDeductible(amountUnderReimbursementClauses(damage.amount, item));
}
