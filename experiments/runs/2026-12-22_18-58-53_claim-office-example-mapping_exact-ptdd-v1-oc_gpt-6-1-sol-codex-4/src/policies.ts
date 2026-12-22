import { itemPrice, type Item } from "./items.js";

export type Policy = { items: Item[]; remainingCap: number };
const capMultiplier = 2;

export function createPolicy(items: Item[]): Policy {
  const insuranceSum = items.reduce((sum, item) => sum + itemPrice(item.type).insuranceValue, 0);
  return { items, remainingCap: insuranceSum * capMultiplier };
}

export function payFromPolicy(policy: Policy, requested: number) {
  const payout = Math.min(requested, policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
