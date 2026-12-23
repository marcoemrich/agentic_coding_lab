import { sumOf } from "./amounts.js";
import { priceListEntry, type Item } from "./price-list.js";

export interface Policy {
  items: Item[];
  remainingCap: number;
}

const CAP_FACTOR = 2;

function insuranceSum(items: Item[]): number {
  return sumOf(items, (item) => priceListEntry(item.type).insuranceValue);
}

/** The total payout per policy is capped at twice the insurance sum. */
export function openPolicy(items: Item[]): Policy {
  return { items, remainingCap: CAP_FACTOR * insuranceSum(items) };
}

/** Pays the desired amount as far as the remaining cap allows, and reduces the cap by it. */
export function drawFromCap(policy: Policy, desiredAmount: number): number {
  const paid = Math.min(desiredAmount, policy.remainingCap);
  policy.remainingCap -= paid;
  return paid;
}
