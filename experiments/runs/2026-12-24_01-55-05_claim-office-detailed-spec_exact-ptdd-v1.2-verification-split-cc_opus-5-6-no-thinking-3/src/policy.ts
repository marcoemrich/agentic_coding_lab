import { catalogueEntry } from "./catalogue.js";
import { totalReimbursement, type Damage } from "./claim.js";
import type { Item } from "./item.js";
import { roundPayout } from "./rounding.js";

const CAP_FACTOR = 2;

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export interface ClaimResult {
  payout: number;
  remainingCap: number;
}

export function createPolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: CAP_FACTOR * insuranceSum(insuredItems) };
}

export function settleClaim(policy: Policy, damages: Damage[]): ClaimResult {
  const payout = roundPayout(Math.min(totalReimbursement(policy.insuredItems, damages), policy.remainingCap));
  policy.remainingCap -= payout;
  return { payout, remainingCap: policy.remainingCap };
}

function insuranceSum(items: Item[]): number {
  return items.reduce((sum, item) => sum + catalogueEntry(item.type).insuranceValue, 0);
}
