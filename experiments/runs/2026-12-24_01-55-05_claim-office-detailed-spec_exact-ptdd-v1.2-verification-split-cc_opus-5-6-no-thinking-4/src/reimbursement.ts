import { isEnchantedAtLeast, type Item } from "./items.js";
import { percentOf } from "./percent.js";

const DEDUCTIBLE = 100;
const STRONG_ENCHANTMENT_LEVEL = 8;
const STRONG_ENCHANTMENT_PERCENT = 50;
const FULL_PERCENT = 100;

export function reimbursementFor(item: Item, amount: number): number {
  if (amount < 0) throw new Error(`negative damage amount: ${amount}`);
  const percent = isEnchantedAtLeast(item, STRONG_ENCHANTMENT_LEVEL) ? STRONG_ENCHANTMENT_PERCENT : FULL_PERCENT;
  return Math.max(0, percentOf(percent, amount) - DEDUCTIBLE);
}
