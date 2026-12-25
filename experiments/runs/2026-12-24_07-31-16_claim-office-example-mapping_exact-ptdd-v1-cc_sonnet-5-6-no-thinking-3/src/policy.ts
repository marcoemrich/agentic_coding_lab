import type { Item } from "./item";
import { insuranceValueOf } from "./price-list";

const CAP_FACTOR = 2;

export interface Policy {
  items: Item[];
  remainingCap: number;
}

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + insuranceValueOf(item.type), 0);
  return { items, remainingCap: CAP_FACTOR * insuranceSum };
}

export function payFromCap(policy: Policy, amount: number): number {
  const paid = Math.min(amount, policy.remainingCap);
  policy.remainingCap -= paid;
  return paid;
}
