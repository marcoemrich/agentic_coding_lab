import type { MatchedDamage } from "./damage-matching.js";
import { percentOf } from "./percentage.js";

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_PERCENT = 50;

export function damagePayout(matchedDamage: MatchedDamage): number {
  return afterDeductible(reimbursement(matchedDamage));
}

function afterDeductible(reimbursedAmount: number): number {
  return Math.max(0, reimbursedAmount - DEDUCTIBLE);
}

function reimbursement({ damage, damagedItem }: MatchedDamage): number {
  const isReduced = (damagedItem.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL;
  return isReduced ? percentOf(damage.amount, REDUCED_REIMBURSEMENT_PERCENT) : damage.amount;
}
