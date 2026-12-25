import { listPrice, type Item } from "./price-list.js";
import { roundPayoutInFavorOfMHPCO } from "./rounding.js";

export interface Damage {
  itemType: string;
  amount: number;
}

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export interface Settlement {
  payout: number;
  remainingCap: number;
}

const DEDUCTIBLE = 100;
const REDUCED_REIMBURSEMENT_ENCHANTMENT = 8;
const REDUCED_REIMBURSEMENT_PERCENT = 50;
const PERCENT = 100;
const CAP_FACTOR = 2;

function policyCap(insuredItems: Item[]): number {
  const insuranceSum = insuredItems.reduce((sum, item) => sum + listPrice(item.type).insuranceValue, 0);
  return CAP_FACTOR * insuranceSum;
}

// Dragon material is fully reimbursed like any other item; the reduced rate takes precedence over it.
function reimbursementPercent(item: Item): number {
  const isReduced = (item.enchantment ?? 0) >= REDUCED_REIMBURSEMENT_ENCHANTMENT;
  return isReduced ? REDUCED_REIMBURSEMENT_PERCENT : PERCENT;
}

function rejectNegativeDamages(damages: Damage[]): void {
  const negative = damages.find(({ amount }) => amount < 0);
  if (negative) throw new Error(`Damage amount must not be negative: ${negative.amount}`);
}

function matchDamagedItems(policy: Policy, damages: Damage[]): Item[] {
  const undamagedItems = [...policy.insuredItems];
  return damages.map(({ itemType }) => {
    const index = undamagedItems.findIndex((item) => item.type === itemType);
    if (index === -1) throw new Error(`Damaged item is not insured by the policy: ${itemType}`);
    return undamagedItems.splice(index, 1)[0];
  });
}

function damagePayout(amount: number, item: Item): number {
  const reimbursement = (amount * reimbursementPercent(item)) / PERCENT;
  return Math.max(0, reimbursement - DEDUCTIBLE);
}

export function openPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}

export function settleClaim(policy: Policy, damages: Damage[]): Settlement {
  rejectNegativeDamages(damages);
  const damagedItems = matchDamagedItems(policy, damages);
  const total = damages.reduce((sum, { amount }, index) => sum + damagePayout(amount, damagedItems[index]), 0);
  const payout = Math.min(roundPayoutInFavorOfMHPCO(total), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
