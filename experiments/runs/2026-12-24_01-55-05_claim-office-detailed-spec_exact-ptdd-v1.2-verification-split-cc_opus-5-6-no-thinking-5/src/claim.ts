import type { Item } from "./catalogue.js";
import { drawFromCap } from "./policy.js";
import type { Policy } from "./policy.js";

const DEDUCTIBLE = 100;
const HALF_REIMBURSED_ENCHANTMENT_LEVEL = 8;
const HALF = 0.5;

export interface Damage {
  itemType: string;
  amount: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

function reimbursement(item: Item, amount: number): number {
  if (amount < 0) throw new Error(`Damage amount must not be negative: ${amount}`);
  const isHalfReimbursed = (item.enchantment ?? 0) >= HALF_REIMBURSED_ENCHANTMENT_LEVEL;
  const reimbursedAmount = isHalfReimbursed ? amount * HALF : amount;
  return Math.max(0, reimbursedAmount - DEDUCTIBLE);
}

function takeDamagedItem(undamagedItems: Item[], itemType: string): Item {
  const index = undamagedItems.findIndex(({ type }) => type === itemType);
  if (index < 0) throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
  const [damagedItem] = undamagedItems.splice(index, 1);
  return damagedItem;
}

function totalReimbursement(coveredItems: Item[], damages: Damage[]): number {
  const undamagedItems = [...coveredItems];
  return damages.reduce(
    (sum, { itemType, amount }) => sum + reimbursement(takeDamagedItem(undamagedItems, itemType), amount),
    0,
  );
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const claimedPayout = Math.floor(totalReimbursement(policy.coveredItems, damages));
  const payout = drawFromCap(policy, claimedPayout);
  return { payout, remainingCap: policy.remainingCap };
}
