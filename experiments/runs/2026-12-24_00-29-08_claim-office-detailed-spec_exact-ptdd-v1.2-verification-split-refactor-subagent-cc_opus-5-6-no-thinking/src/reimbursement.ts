import { percentOf } from "./amounts.js";
import { rejectNegativeAmount } from "./damage.js";
import type { Damage } from "./damage.js";
import { isEnchantedAtLeast } from "./item.js";
import type { Item } from "./item.js";

const DEDUCTIBLE = 100;
const HALF_REIMBURSED_ENCHANTMENT_LEVEL = 8;
const HALF_REIMBURSEMENT_PERCENT = 50;
const FULL_REIMBURSEMENT_PERCENT = 100;

export function reimbursementFor(damage: Damage, damagedItem: Item): number {
  rejectNegativeAmount(damage);
  const reimbursedAmount = percentOf(damage.amount, reimbursementPercentFor(damagedItem));
  return Math.max(0, reimbursedAmount - DEDUCTIBLE);
}

function reimbursementPercentFor(item: Item): number {
  return isEnchantedAtLeast(item, HALF_REIMBURSED_ENCHANTMENT_LEVEL)
    ? HALF_REIMBURSEMENT_PERCENT
    : FULL_REIMBURSEMENT_PERCENT;
}
