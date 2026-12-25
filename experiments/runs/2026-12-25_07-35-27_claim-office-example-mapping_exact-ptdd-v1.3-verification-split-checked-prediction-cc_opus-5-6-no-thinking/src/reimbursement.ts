import { priceListEntry } from "./price-list.js";
import type { ClaimResult, Damage, Item } from "./scenario.js";
import { sumOf } from "./sum-of.js";

const DEDUCTIBLE = 100;
const HALVING_ENCHANTMENT = 8;
const HALVING_DIVISOR = 2;
const CAP_FACTOR = 2;

export interface Policy {
  items: Item[];
  remainingCap: number;
}

interface DamagedItem {
  item: Item;
  amount: number;
}

function insuranceSum(items: Item[]): number {
  return sumOf(items, (item) => priceListEntry(item.type).insuranceValue);
}

export function issuePolicy(items: Item[]): Policy {
  return { items, remainingCap: CAP_FACTOR * insuranceSum(items) };
}

function matchDamagedItems(items: Item[], damages: Damage[]): DamagedItem[] {
  const undamaged = [...items];
  return damages.map(({ itemType, amount }) => {
    const position = undamaged.findIndex((item) => item.type === itemType);
    if (position < 0) throw new Error(`Damaged item is not covered by the policy: ${itemType}`);
    const [item] = undamaged.splice(position, 1);
    return { item, amount };
  });
}

function reimbursableAmount({ item, amount }: DamagedItem): number {
  const isHalved = (item.enchantment ?? 0) >= HALVING_ENCHANTMENT;
  return isHalved ? amount / HALVING_DIVISOR : amount;
}

function reimbursementFor(damagedItem: DamagedItem): number {
  return Math.max(reimbursableAmount(damagedItem) - DEDUCTIBLE, 0);
}

function rejectNegativeAmounts(damages: Damage[]): void {
  const negative = damages.find(({ amount }) => amount < 0);
  if (negative) throw new Error(`Damage amount must not be negative: ${negative.amount}`);
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  rejectNegativeAmounts(damages);
  const reimbursement = sumOf(matchDamagedItems(policy.items, damages), reimbursementFor);
  const payout = Math.floor(Math.min(reimbursement, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
