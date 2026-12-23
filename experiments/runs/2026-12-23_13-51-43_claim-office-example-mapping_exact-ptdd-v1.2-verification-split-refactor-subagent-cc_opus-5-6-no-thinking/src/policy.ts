import { insuranceSum, type Item } from "./price-list.js";

const CAP_FACTOR = 2;

export interface Policy {
  insuredItems: Item[];
  remainingCap: number;
}

export function issuePolicy(insuredItems: Item[]): Policy {
  return { insuredItems, remainingCap: insuranceSum(insuredItems) * CAP_FACTOR };
}

export function limitToRemainingCap(policy: Policy, desiredPayout: number): number {
  return Math.min(desiredPayout, policy.remainingCap);
}

export function deductFromCap(policy: Policy, payout: number): Policy {
  return { ...policy, remainingCap: policy.remainingCap - payout };
}
