import type { Item } from "./item.js";
import { priceListEntry } from "./price-list.js";

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

const CAP_FACTOR = 2;

function insuranceSum(insuredItems: Item[]): number {
  return insuredItems.reduce((sum, item) => sum + priceListEntry(item.type).insuranceValue, 0);
}

function policyCap(insuredItems: Item[]): number {
  return CAP_FACTOR * insuranceSum(insuredItems);
}

export function issuePolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}

export function payOutWithinCap(policy: Policy, desiredPayout: number): number {
  const payout = Math.min(desiredPayout, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}
