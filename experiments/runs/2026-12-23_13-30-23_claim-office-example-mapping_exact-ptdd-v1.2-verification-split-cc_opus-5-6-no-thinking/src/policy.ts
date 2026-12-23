import { priceListEntry } from "./price-list.js";
import type { ClaimResult, Item } from "./scenario.js";

export interface Policy {
  items: Item[];
  remainingCap: number;
}

const CAP_FACTOR = 2;

export function openPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + priceListEntry(item.type).insuranceValue, 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

export function payOut(policy: Policy, desiredPayout: number): ClaimResult {
  const payout = Math.floor(Math.min(desiredPayout, policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
