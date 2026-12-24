import type { Item } from "./catalogue.js";
import { percentOf } from "./percent.js";
import { payOut, type Policy } from "./policy.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const HIGH_ENCHANTMENT = 8;
const HIGH_ENCHANTMENT_PERCENT = 50;

function reimbursement(item: Item, amount: number): number {
  const isHighlyEnchanted = (item.enchantment ?? 0) >= HIGH_ENCHANTMENT;
  const reimbursed = isHighlyEnchanted ? percentOf(amount, HIGH_ENCHANTMENT_PERCENT) : amount;
  return Math.max(0, reimbursed - DEDUCTIBLE);
}

function damagedItems(insuredItems: Item[], damages: Damage[]): Item[] {
  const undamaged = [...insuredItems];
  return damages.map(({ itemType }) => {
    const item = undamaged.find(({ type }) => type === itemType);
    if (item === undefined) throw new Error(`Damage not covered by the policy: ${itemType}`);
    undamaged.splice(undamaged.indexOf(item), 1);
    return item;
  });
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find(({ amount }) => amount < 0);
  if (negative) throw new Error(`Negative damage amount: ${negative.amount}`);
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeAmounts(damages);
  const items = damagedItems(policy.insuredItems, damages);
  const reimbursed = damages.reduce(
    (sum, damage, index) => sum + reimbursement(items[index], damage.amount),
    0,
  );
  const payout = payOut(policy, reimbursed);
  return { payout, remainingCap: policy.remainingCap };
}
