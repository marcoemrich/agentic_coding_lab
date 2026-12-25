import type { Item } from "./item.js";
import { listingOf } from "./price-list.js";

export interface Policy {
  items: Item[];
  remainingCap: number;
}

const CAP_FACTOR = 2;

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + listingOf(item.type).insuranceValue, 0);
}

export function issuePolicy(items: Item[]): Policy {
  return { items, remainingCap: CAP_FACTOR * insuranceSum(items) };
}

/** Draws the amount from the policy's cap and returns what is actually paid. */
export function payOut(policy: Policy, amount: number): number {
  const payout = Math.min(amount, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}
