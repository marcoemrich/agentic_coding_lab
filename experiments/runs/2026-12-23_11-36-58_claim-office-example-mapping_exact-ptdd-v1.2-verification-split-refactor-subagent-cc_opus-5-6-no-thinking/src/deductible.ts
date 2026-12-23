const DEDUCTIBLE_PER_DAMAGE = 100;

export function lessDeductible(reimbursement: number): number {
  return Math.max(0, reimbursement - DEDUCTIBLE_PER_DAMAGE);
}
