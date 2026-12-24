import { itemTerms } from "./item-catalogue";
import type { Item } from "./scenario";

const CAP_FACTOR = 2;

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function createPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}

export function drawOnRemainingCap(policy: Policy, claimedPayout: number): number {
  const payout = Math.min(claimedPayout, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}

function policyCap(insuredItems: Item[]): number {
  return CAP_FACTOR * insuranceSum(insuredItems);
}

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + itemTerms(item.type).insuranceValue, 0);
}
