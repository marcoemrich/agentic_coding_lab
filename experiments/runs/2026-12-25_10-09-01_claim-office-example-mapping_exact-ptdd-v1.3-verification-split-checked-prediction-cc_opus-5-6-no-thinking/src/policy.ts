import { claimPayout, type Damage } from "./claim.js";
import type { Item } from "./item.js";
import { priceOf } from "./price-list.js";

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

const CAP_FACTOR = 2;

export function issuePolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: policyCap(insuredItems) };
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const payout = Math.min(claimPayout(policy.insuredItems, damages), policy.remainingCap);
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

function policyCap(insuredItems: Item[]): number {
  return CAP_FACTOR * insuranceSum(insuredItems);
}

function insuranceSum(insuredItems: Item[]): number {
  return insuredItems.reduce((sum, item) => sum + priceOf(item.type).insuranceValue, 0);
}
