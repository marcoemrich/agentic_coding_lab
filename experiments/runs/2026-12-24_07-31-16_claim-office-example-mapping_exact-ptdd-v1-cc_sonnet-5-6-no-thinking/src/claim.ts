import { percentOf } from "./money";
import { listEntry } from "./price-list";
import type { Item } from "./premium";

export interface Damage {
  itemType: string;
  amount: number;
}

const DEDUCTIBLE = 100;
const CAP_FACTOR = 2;
const REDUCED_ENCHANTMENT_LEVEL = 8;
const REDUCED_PERCENT = 50;

function reimbursement(item: Item, amount: number): number {
  const isReduced = (item.enchantment ?? 0) >= REDUCED_ENCHANTMENT_LEVEL;
  return isReduced ? percentOf(REDUCED_PERCENT, amount) : amount;
}

function coveredItem(unclaimed: Item[], itemType: string): Item {
  const index = unclaimed.findIndex((candidate) => candidate.type === itemType);
  if (index < 0) throw new Error(`no insured item left for damage to: ${itemType}`);
  return unclaimed.splice(index, 1)[0];
}

function claimPayout(items: Item[], damages: Damage[]): number {
  const unclaimed = [...items];
  const exactPayout = damages.reduce((sum, damage) => {
    if (damage.amount < 0) throw new Error(`negative damage amount: ${damage.amount}`);
    const item = coveredItem(unclaimed, damage.itemType);
    return sum + Math.max(0, reimbursement(item, damage.amount) - DEDUCTIBLE);
  }, 0);
  return Math.floor(exactPayout); // rounded in the MHPCO's favor
}

function policyCap(items: Item[]): number {
  return CAP_FACTOR * items.reduce((sum, item) => sum + listEntry(item.type).insuranceValue, 0);
}

export interface Policy {
  items: Item[];
  remainingCap: number;
}

export function openPolicy(items: Item[]): Policy {
  return { items, remainingCap: policyCap(items) };
}

export function settleClaim(policy: Policy, damages: Damage[]): { payout: number; remainingCap: number } {
  const payout = Math.min(claimPayout(policy.items, damages), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
