import type { Item } from "./item.js";
import { policyCap } from "./policy-cap.js";

export interface Policy {
  readonly items: Item[];
  remainingCap: number;
}

export function issuePolicy(items: Item[]): Policy {
  return { items, remainingCap: policyCap(items) };
}

export function payOutWithinCap(policy: Policy, desiredPayout: number): number {
  const payout = Math.min(desiredPayout, policy.remainingCap);
  policy.remainingCap -= payout;
  return payout;
}
