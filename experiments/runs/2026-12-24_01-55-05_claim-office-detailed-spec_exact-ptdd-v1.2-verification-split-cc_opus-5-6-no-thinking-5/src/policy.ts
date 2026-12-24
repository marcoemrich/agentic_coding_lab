import { catalogueEntry } from "./catalogue.js";
import type { Item } from "./catalogue.js";

const CAP_FACTOR = 2;

export interface Policy {
  coveredItems: Item[];
  remainingCap: number;
}

function policyCap(items: Item[]): number {
  const insuranceSum = items.reduce((sum, item) => sum + catalogueEntry(item.type).insuranceValue, 0);
  return insuranceSum * CAP_FACTOR;
}

export function createPolicy(coveredItems: Item[]): Policy {
  return { coveredItems, remainingCap: policyCap(coveredItems) };
}

export function drawFromCap(policy: Policy, amount: number): number {
  const payout = Math.min(amount, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}
