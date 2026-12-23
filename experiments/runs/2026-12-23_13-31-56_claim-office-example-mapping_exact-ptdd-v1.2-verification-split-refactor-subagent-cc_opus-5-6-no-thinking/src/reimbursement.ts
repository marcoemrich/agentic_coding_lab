const DEDUCTIBLE = 100;
const FULL_REIMBURSEMENT_RATE = 1;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_RATE = 0.5;

export function reimbursement(damageAmount: number, enchantment = 0): number {
  return afterDeductible(damageAmount * reimbursementRate(enchantment));
}

function afterDeductible(amount: number): number {
  return Math.max(0, amount - DEDUCTIBLE);
}

function reimbursementRate(enchantment: number): number {
  return enchantment >= REDUCED_REIMBURSEMENT_LEVEL
    ? REDUCED_REIMBURSEMENT_RATE
    : FULL_REIMBURSEMENT_RATE;
}
