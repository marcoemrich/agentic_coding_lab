import { percentOf } from "./percentage.js";
import type { Damage, Item } from "./scenario.js";

const DEDUCTIBLE = 100;
const HIGH_ENCHANTMENT_MIN_LEVEL = 8;
const HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT = 50;

export function damageReimbursement(damage: Damage, damagedItem: Item): number {
  return subtractDeductible(reimbursableAmount(damage, damagedItem));
}

// Dragon material needs no clause of its own: full reimbursement is the default, and the
// high-enchantment clause takes precedence over it.
function reimbursableAmount(damage: Damage, damagedItem: Item): number {
  return isHighlyEnchanted(damagedItem)
    ? percentOf(damage.amount, HIGH_ENCHANTMENT_REIMBURSEMENT_PERCENT)
    : damage.amount;
}

function isHighlyEnchanted(item: Item): boolean {
  return item.enchantment !== undefined && item.enchantment >= HIGH_ENCHANTMENT_MIN_LEVEL;
}

function subtractDeductible(amount: number): number {
  return Math.max(0, amount - DEDUCTIBLE);
}
