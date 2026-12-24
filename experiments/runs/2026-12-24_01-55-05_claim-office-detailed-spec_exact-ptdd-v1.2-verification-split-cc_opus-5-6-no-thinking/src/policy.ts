import { termsOf, type Item } from "./catalogue.js";

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

const CAP_FACTOR = 2;

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + termsOf(item.type).insuranceValue, 0);
}

export function openPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: CAP_FACTOR * insuranceSum(insuredItems) };
}

/** Pays out whole G only, limited by the remaining cap, which shrinks by the payout. */
export function payOut(policy: Policy, reimbursed: number): number {
  const payout = Math.floor(Math.min(reimbursed, policy.remainingCap));
  policy.remainingCap -= payout;
  return payout;
}
