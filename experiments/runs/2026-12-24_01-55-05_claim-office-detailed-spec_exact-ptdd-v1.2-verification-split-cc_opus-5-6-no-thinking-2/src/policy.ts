import { insuranceValue } from "./catalogue";
import type { Item } from "./catalogue";

export interface Policy {
  insured: Item[];
  remainingCap: number;
}

const CAP_FACTOR = 2;

function policyCap(insured: Item[]): number {
  const insuranceSum = insured.reduce((sum, item) => sum + insuranceValue(item), 0);
  return CAP_FACTOR * insuranceSum;
}

export function openPolicy(insured: Item[]): Policy {
  return { insured, remainingCap: policyCap(insured) };
}

export function payOut(policy: Policy, reimbursement: number): number {
  const payout = Math.floor(Math.min(reimbursement, policy.remainingCap));
  policy.remainingCap -= payout;
  return payout;
}
