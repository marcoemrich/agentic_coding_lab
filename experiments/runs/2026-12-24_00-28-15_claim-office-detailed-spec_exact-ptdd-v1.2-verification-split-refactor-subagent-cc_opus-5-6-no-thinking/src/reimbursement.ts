import type { Damage, Item } from "./scenario";

const DEDUCTIBLE = 100;
const FULL_SHARE = 1;
const HIGH_ENCHANTMENT_SHARE = 0.5;
const HIGH_ENCHANTMENT_MIN_LEVEL = 8;

export function reimbursementFor({ amount }: Damage, damagedItem: Item): number {
  return Math.max(0, amount * reimbursedShare(damagedItem) - DEDUCTIBLE);
}

// Dragon material needs no branch: its full reimbursement is the default, and the high-enchantment clause outranks it.
function reimbursedShare({ enchantment = 0 }: Item): number {
  return enchantment >= HIGH_ENCHANTMENT_MIN_LEVEL ? HIGH_ENCHANTMENT_SHARE : FULL_SHARE;
}
