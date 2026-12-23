import { claimPayout } from "./claim-payout.js";
import type { Damage } from "./damage-coverage.js";
import type { Item } from "./item.js";
import { policyCap } from "./policy-cap.js";

export interface Policy {
  items: Item[];
  remainingCap: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export function issuePolicy(items: Item[]): Policy {
  return { items, remainingCap: policyCap(items) };
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const payout = Math.min(claimPayout(policy.items, damages), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}
