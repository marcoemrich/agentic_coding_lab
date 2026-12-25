import type { Item } from "./item.js";
import { percentOf } from "./percent.js";

export interface Damage {
  itemType: string;
  amount: number;
}

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_LEVEL = 8;
const REDUCED_REIMBURSEMENT_PERCENT = 50;

export function claimPayout(insuredItems: Item[], damages: Damage[]): number {
  damages.forEach(assertValidAmount);
  const total = damages.reduce(
    (sum, { amount }, index) =>
      sum + damagePayout(damagedItem(insuredItems, damages, index), amount),
    0,
  );
  return Math.floor(total);
}

function assertValidAmount({ amount }: Damage): void {
  if (amount < 0) {
    throw new Error(`negative damage amount: ${amount}`);
  }
}

function damagedItem(insuredItems: Item[], damages: Damage[], index: number): Item {
  const { itemType } = damages[index];
  const earlierAlike = damages.slice(0, index).filter((damage) => damage.itemType === itemType);
  const item = insuredItems.filter((insured) => insured.type === itemType).at(earlierAlike.length);
  if (!item) {
    throw new Error(`damaged item not covered by the policy: ${itemType}`);
  }
  return item;
}

function damagePayout(item: Item, amount: number): number {
  return Math.max(0, reimbursement(item, amount) - DEDUCTIBLE);
}

function reimbursement(item: Item, amount: number): number {
  return (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_LEVEL
    ? percentOf(REDUCED_REIMBURSEMENT_PERCENT, amount)
    : amount;
}
